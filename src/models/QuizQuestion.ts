import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

// QuizQuestion attributes interface
export interface QuizQuestionAttributes {
  id: string;
  quizId: string;
  question: string;
  type: 'multiple_choice' | 'true_false' | 'essay';
  options: string[];
  correctAnswer: any;
  points: number;
  explanation?: string;
  order: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// Optional fields for creation
export interface QuizQuestionCreationAttributes extends Optional<QuizQuestionAttributes, 'id' | 'points' | 'createdAt' | 'updatedAt'> {}

// QuizQuestion model class
class QuizQuestion extends Model<QuizQuestionAttributes, QuizQuestionCreationAttributes> implements QuizQuestionAttributes {
  public id!: string;
  public quizId!: string;
  public question!: string;
  public type!: 'multiple_choice' | 'true_false' | 'essay';
  public options!: string[];
  public correctAnswer!: any;
  public points!: number;
  public explanation?: string;
  public order!: number;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations
  public quiz?: any;
}

// Initialize QuizQuestion model
QuizQuestion.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    quizId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'quizzes',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    question: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    type: {
      type: DataTypes.ENUM('multiple_choice', 'true_false', 'essay'),
      allowNull: false
    },
    options: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: []
    },
    correctAnswer: {
      type: DataTypes.JSON,
      allowNull: false
    },
    points: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    explanation: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    order: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    }
  },
  {
    sequelize,
    tableName: 'quiz_questions',
    timestamps: true,
    indexes: [
      {
        fields: ['quizId']
      },
      {
        fields: ['quizId', 'order']
      }
    ]
  }
);

export default QuizQuestion;
