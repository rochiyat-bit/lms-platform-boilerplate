import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

// Quiz attributes interface
export interface QuizAttributes {
  id: string;
  lessonId: string;
  title: string;
  description?: string;
  passingScore: number;
  timeLimit?: number;
  maxAttempts?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// Optional fields for creation
export interface QuizCreationAttributes extends Optional<QuizAttributes, 'id' | 'passingScore' | 'createdAt' | 'updatedAt'> {}

// Quiz model class
class Quiz extends Model<QuizAttributes, QuizCreationAttributes> implements QuizAttributes {
  public id!: string;
  public lessonId!: string;
  public title!: string;
  public description?: string;
  public passingScore!: number;
  public timeLimit?: number;
  public maxAttempts?: number;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations
  public lesson?: any;
  public questions?: any[];
  public attempts?: any[];
}

// Initialize Quiz model
Quiz.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    lessonId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      references: {
        model: 'lessons',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    passingScore: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 70,
      validate: {
        min: 0,
        max: 100
      }
    },
    timeLimit: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'Time limit in minutes'
    },
    maxAttempts: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'quizzes',
    timestamps: true,
    indexes: [
      {
        fields: ['lessonId']
      }
    ]
  }
);

export default Quiz;
