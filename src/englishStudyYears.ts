// Only years with a complete reviewed web/PDF guide use the comparison layout.
export const englishStudyYears = [2017, 2018] as const;
export type EnglishStudyYear = typeof englishStudyYears[number];
export const hasEnglishStudy = (year?: number): year is EnglishStudyYear =>
  englishStudyYears.some(value => value === year);
