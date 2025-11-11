/**
 * Models Index
 * This file imports all models and sets up their associations
 */

import User from './User';
import Category from './Category';
import Course from './Course';
import Section from './Section';
import Lesson from './Lesson';
import Enrollment from './Enrollment';
import LessonProgress from './LessonProgress';
import Quiz from './Quiz';
import QuizQuestion from './QuizQuestion';
import QuizAttempt from './QuizAttempt';
import Assignment from './Assignment';
import AssignmentSubmission from './AssignmentSubmission';
import Discussion from './Discussion';
import DiscussionReply from './DiscussionReply';
import Announcement from './Announcement';
import Certificate from './Certificate';

/**
 * Set up model associations
 */

// User associations
User.hasMany(Course, { foreignKey: 'instructorId', as: 'courses' });
User.hasMany(Enrollment, { foreignKey: 'studentId', as: 'enrollments' });
User.hasMany(QuizAttempt, { foreignKey: 'studentId', as: 'quizAttempts' });
User.hasMany(AssignmentSubmission, { foreignKey: 'studentId', as: 'submissions' });
User.hasMany(Discussion, { foreignKey: 'userId', as: 'discussions' });
User.hasMany(DiscussionReply, { foreignKey: 'userId', as: 'replies' });
User.hasMany(Announcement, { foreignKey: 'instructorId', as: 'announcements' });

// Category associations
Category.hasMany(Course, { foreignKey: 'categoryId', as: 'courses' });

// Course associations
Course.belongsTo(User, { foreignKey: 'instructorId', as: 'instructor' });
Course.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });
Course.hasMany(Section, { foreignKey: 'courseId', as: 'sections' });
Course.hasMany(Enrollment, { foreignKey: 'courseId', as: 'enrollments' });
Course.hasMany(Discussion, { foreignKey: 'courseId', as: 'discussions' });
Course.hasMany(Announcement, { foreignKey: 'courseId', as: 'announcements' });

// Section associations
Section.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });
Section.hasMany(Lesson, { foreignKey: 'sectionId', as: 'lessons' });

// Lesson associations
Lesson.belongsTo(Section, { foreignKey: 'sectionId', as: 'section' });
Lesson.hasOne(Quiz, { foreignKey: 'lessonId', as: 'quiz' });
Lesson.hasOne(Assignment, { foreignKey: 'lessonId', as: 'assignment' });
Lesson.hasMany(LessonProgress, { foreignKey: 'lessonId', as: 'progress' });

// Enrollment associations
Enrollment.belongsTo(User, { foreignKey: 'studentId', as: 'student' });
Enrollment.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });
Enrollment.hasMany(LessonProgress, { foreignKey: 'enrollmentId', as: 'lessonProgress' });
Enrollment.hasOne(Certificate, { foreignKey: 'enrollmentId', as: 'certificate' });

// LessonProgress associations
LessonProgress.belongsTo(Enrollment, { foreignKey: 'enrollmentId', as: 'enrollment' });
LessonProgress.belongsTo(Lesson, { foreignKey: 'lessonId', as: 'lesson' });

// Quiz associations
Quiz.belongsTo(Lesson, { foreignKey: 'lessonId', as: 'lesson' });
Quiz.hasMany(QuizQuestion, { foreignKey: 'quizId', as: 'questions' });
Quiz.hasMany(QuizAttempt, { foreignKey: 'quizId', as: 'attempts' });

// QuizQuestion associations
QuizQuestion.belongsTo(Quiz, { foreignKey: 'quizId', as: 'quiz' });

// QuizAttempt associations
QuizAttempt.belongsTo(Quiz, { foreignKey: 'quizId', as: 'quiz' });
QuizAttempt.belongsTo(User, { foreignKey: 'studentId', as: 'student' });

// Assignment associations
Assignment.belongsTo(Lesson, { foreignKey: 'lessonId', as: 'lesson' });
Assignment.hasMany(AssignmentSubmission, { foreignKey: 'assignmentId', as: 'submissions' });

// AssignmentSubmission associations
AssignmentSubmission.belongsTo(Assignment, { foreignKey: 'assignmentId', as: 'assignment' });
AssignmentSubmission.belongsTo(User, { foreignKey: 'studentId', as: 'student' });
AssignmentSubmission.belongsTo(User, { foreignKey: 'gradedBy', as: 'grader' });

// Discussion associations
Discussion.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });
Discussion.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Discussion.hasMany(DiscussionReply, { foreignKey: 'discussionId', as: 'replies' });

// DiscussionReply associations
DiscussionReply.belongsTo(Discussion, { foreignKey: 'discussionId', as: 'discussion' });
DiscussionReply.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Announcement associations
Announcement.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });
Announcement.belongsTo(User, { foreignKey: 'instructorId', as: 'instructor' });

// Certificate associations
Certificate.belongsTo(Enrollment, { foreignKey: 'enrollmentId', as: 'enrollment' });

/**
 * Export all models
 */
export {
  User,
  Category,
  Course,
  Section,
  Lesson,
  Enrollment,
  LessonProgress,
  Quiz,
  QuizQuestion,
  QuizAttempt,
  Assignment,
  AssignmentSubmission,
  Discussion,
  DiscussionReply,
  Announcement,
  Certificate
};

export default {
  User,
  Category,
  Course,
  Section,
  Lesson,
  Enrollment,
  LessonProgress,
  Quiz,
  QuizQuestion,
  QuizAttempt,
  Assignment,
  AssignmentSubmission,
  Discussion,
  DiscussionReply,
  Announcement,
  Certificate
};
