
export const loadComponent = async (lessonId) => {
  try {
    const module = await import(`./Lesson_${lessonId}.jsx`);
    return module.default;
  } catch (error) {
    console.error('Error loading component:', error);
    return null;
  }
}
