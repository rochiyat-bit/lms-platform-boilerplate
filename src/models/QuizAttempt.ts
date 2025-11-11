import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

// QuizAttempt attributes interface
export interface QuizAttemptAttributes {
  id: string;
  quizId: string;
  studentId: string;
  answers: any;
  score: number;
  isPassed: boolean;
  attemptNumber: number;
  startedAt: Date;
  submittedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

// Optional fields for creation
export interface QuizAttemptCreationAttributes extends Optional<QuizAttemptAttributes, 'id' | 'score' | 'isPassed' | 'startedAt' | 'createdAt' | 'updatedAt'> {}

// QuizAttempt model class
class QuizAttempt extends Model<QuizAttemptAttributes, QuizAttemptCreationAttributes> implements QuizAttemptAttributes {
  public id!: string;
  public quizId!: string;
  public studentId!: string;
  public answers!: any;
  public score!: number;
  public isPassed!: boolean;
  public attemptNumber!: number;
  public startedAt!: Date;
  public submittedAt?: Date;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations
  public quiz?: any;
  public student?: any;
}

// Initialize QuizAttempt model
QuizAttempt.init(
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
    studentId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    answers: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: {}
    },
    score: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0
    },
    isPassed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    attemptNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    startedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    submittedAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'quiz_attempts',
    timestamps: true,
    indexes: [
      {
        fields: ['quizId']
      },
      {
        fields: ['studentId']
      },
      {
        fields: ['quizId', 'studentId']
      }
    ]
  }
);

export default QuizAttempt;
