import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

// LessonProgress attributes interface
export interface LessonProgressAttributes {
  id: string;
  enrollmentId: string;
  lessonId: string;
  isCompleted: boolean;
  completedAt?: Date;
  watchTime?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// Optional fields for creation
export interface LessonProgressCreationAttributes extends Optional<LessonProgressAttributes, 'id' | 'isCompleted' | 'watchTime' | 'createdAt' | 'updatedAt'> {}

// LessonProgress model class
class LessonProgress extends Model<LessonProgressAttributes, LessonProgressCreationAttributes> implements LessonProgressAttributes {
  public id!: string;
  public enrollmentId!: string;
  public lessonId!: string;
  public isCompleted!: boolean;
  public completedAt?: Date;
  public watchTime?: number;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations
  public enrollment?: any;
  public lesson?: any;
}

// Initialize LessonProgress model
LessonProgress.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    enrollmentId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'enrollments',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    lessonId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'lessons',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    isCompleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    watchTime: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'Watch time in seconds'
    }
  },
  {
    sequelize,
    tableName: 'lesson_progress',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['enrollmentId', 'lessonId']
      },
      {
        fields: ['enrollmentId']
      },
      {
        fields: ['lessonId']
      }
    ]
  }
);

export default LessonProgress;
