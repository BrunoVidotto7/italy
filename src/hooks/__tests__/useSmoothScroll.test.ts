import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => {
  const lenisOnMock = vi.fn();
  const lenisOffMock = vi.fn();
  const lenisRafMock = vi.fn();
  const lenisScrollToMock = vi.fn();
  const lenisDestroyMock = vi.fn();

  const LenisMock = vi.fn().mockImplementation(() => ({
    on: lenisOnMock,
    off: lenisOffMock,
    raf: lenisRafMock,
    scrollTo: lenisScrollToMock,
    destroy: lenisDestroyMock,
  }));

  const tickerAddMock = vi.fn();
  const tickerRemoveMock = vi.fn();
  const tickerLagSmoothingMock = vi.fn();
  const registerPluginMock = vi.fn();
  const scrollTriggerUpdateMock = vi.fn();

  return {
    lenisOnMock,
    lenisOffMock,
    lenisRafMock,
    lenisScrollToMock,
    lenisDestroyMock,
    LenisMock,
    tickerAddMock,
    tickerRemoveMock,
    tickerLagSmoothingMock,
    registerPluginMock,
    scrollTriggerUpdateMock,
  };
});

vi.mock('lenis', () => ({
  default: mocks.LenisMock,
}));

vi.mock('gsap', () => ({
  default: {
    registerPlugin: mocks.registerPluginMock,
    ticker: {
      add: mocks.tickerAddMock,
      remove: mocks.tickerRemoveMock,
      lagSmoothing: mocks.tickerLagSmoothingMock,
    },
  },
}));

vi.mock('gsap/ScrollTrigger', () => ({
  ScrollTrigger: {
    update: mocks.scrollTriggerUpdateMock,
  },
}));

import { useSmoothScroll } from '../useSmoothScroll';

function stubMatchMedia(reducedMotion: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)' ? reducedMotion : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

describe('useSmoothScroll', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('initializes Lenis synced with gsap ticker and cleans up on unmount', () => {
    stubMatchMedia(false);

    const { result, unmount } = renderHook(() => useSmoothScroll(true));

    expect(mocks.LenisMock).toHaveBeenCalledTimes(1);
    expect(mocks.registerPluginMock).toHaveBeenCalledTimes(1);
    expect(mocks.lenisOnMock).toHaveBeenCalledWith('scroll', mocks.scrollTriggerUpdateMock);
    expect(mocks.tickerAddMock).toHaveBeenCalledTimes(1);

    const registeredTick = mocks.tickerAddMock.mock.calls[0][0] as (time: number) => void;
    registeredTick(1.5);
    expect(mocks.lenisRafMock).toHaveBeenCalledWith(1500);

    act(() => {
      result.current.scrollToSection('');
      result.current.scrollToSection('#');
    });
    expect(mocks.lenisScrollToMock).not.toHaveBeenCalled();

    act(() => {
      result.current.scrollToSection('firenze');
      result.current.scrollToTop();
    });

    expect(mocks.lenisScrollToMock).toHaveBeenCalledWith('#firenze');
    expect(mocks.lenisScrollToMock).toHaveBeenCalledWith(0);

    unmount();

    expect(mocks.tickerRemoveMock).toHaveBeenCalledWith(registeredTick);
    expect(mocks.lenisOffMock).toHaveBeenCalledWith('scroll', mocks.scrollTriggerUpdateMock);
    expect(mocks.lenisDestroyMock).toHaveBeenCalledTimes(1);
  });

  it('falls back to native scrolling when prefers-reduced-motion is active or disabled', () => {
    stubMatchMedia(true);

    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const targetEl = document.createElement('section');
    targetEl.id = 'palermo';
    const scrollIntoViewMock = vi.fn();
    targetEl.scrollIntoView = scrollIntoViewMock;
    document.body.appendChild(targetEl);

    const { result } = renderHook(() => useSmoothScroll(true));

    expect(mocks.LenisMock).not.toHaveBeenCalled();

    act(() => {
      result.current.scrollToSection('palermo');
      result.current.scrollToTop();
    });

    expect(scrollIntoViewMock).toHaveBeenCalledWith({ behavior: 'auto' });
    expect(scrollToSpy).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });

    targetEl.remove();
    scrollToSpy.mockRestore();
  });
});
