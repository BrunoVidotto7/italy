import type { Dish, DishCourse, DishId } from '../content/tavola';

export type ComandaCourse = Exclude<DishCourse, 'caffe'>;
export type ComandaSelection = Readonly<Partial<Record<ComandaCourse, DishId>>>;

export const COMANDA_COURSES: readonly ComandaCourse[] = ['primo', 'secondo', 'dolce'];

const COURSE_LABELS: Record<ComandaCourse, string> = {
  primo: 'primo',
  secondo: 'secondo ou pizza',
  dolce: 'dolce',
};

export function selectDish(selection: ComandaSelection, dish: Dish): ComandaSelection {
  if (dish.course === 'caffe') {
    return selection;
  }
  const course = dish.course as ComandaCourse;
  if (selection[course] === dish.id) {
    const next = { ...selection };
    delete next[course];
    return next;
  }
  return { ...selection, [course]: dish.id };
}

export function isComandaComplete(selection: ComandaSelection): boolean {
  return COMANDA_COURSES.every((course) => selection[course] !== undefined);
}

export function comandaVerdict(selection: ComandaSelection): string {
  if (isComandaComplete(selection)) {
    return 'Ottima scelta! A nonna aprova.';
  }
  const missing = COMANDA_COURSES.filter((c) => selection[c] === undefined)
    .map((c) => COURSE_LABELS[c])
    .join(', ');
  return `Falta escolher: ${missing}`;
}
