import { describe, expect, it } from 'vitest';
import { DISHES } from '../../content/tavola';
import { comandaVerdict, isComandaComplete, selectDish } from '../comanda';

const dish = (id: string) => DISHES.find((d) => d.id === id)!;

describe('comanda', () => {
  it('starts incomplete and lists all missing courses', () => {
    expect(isComandaComplete({})).toBe(false);
    expect(comandaVerdict({})).toBe('Falta escolher: primo, secondo ou pizza, dolce');
  });

  it('replaces the dish within the same course', () => {
    let sel = selectDish({}, dish('carbonara'));
    sel = selectDish(sel, dish('cacioPepe'));
    expect(sel.primo).toBe('cacioPepe');
  });

  it('deselects when the same dish is picked twice', () => {
    let sel = selectDish({}, dish('cacioPepe'));
    sel = selectDish(sel, dish('cacioPepe'));
    expect(sel.primo).toBeUndefined();
  });

  it('ignores caffe-course dishes', () => {
    const sel = selectDish({}, dish('espresso'));
    expect(sel).toEqual({});
  });

  it('is complete with a fun verdict once all courses are chosen', () => {
    let sel = selectDish({}, dish('carbonara'));
    sel = selectDish(sel, dish('pizza'));
    sel = selectDish(sel, dish('tiramisu'));
    expect(isComandaComplete(sel)).toBe(true);
    expect(comandaVerdict(sel)).toBe('Ottima scelta! A nonna aprova.');
  });
});
