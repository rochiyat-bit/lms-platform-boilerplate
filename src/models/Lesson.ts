import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

// Lesson content type
export interface LessonContent {
  videoUrl?: string;
  textContent?: string;
  attachments?: string[];
}

// Lesson attributes interface
export interface LessonAttributes {
  id: string;
  sectionId: string;
  title: string;
  type: 'video' | 'text' | 'quiz' | 'assignment';
  content: LessonContent;
  duration?: number;
  order: number;
  isFree: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

// Optional fields for creation
export interface LessonCreationAttributes extends Optional<LessonAttributes, 'id' | 'isFree' | 'createdAt' | 'updatedAt'> {}

// Lesson model class
class Lesson extends Model<LessonAttributes, LessonCreationAttributes> implements LessonAttributes {
  public id!: string;
  public sectionId!: string;
  public title!: string;
  public type!: 'video' | 'text' | 'quiz' | 'assignment';
  public content!: LessonContent;
  public duration?: number;
  public order!: number;
  public isFree!: boolean;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations
  public section?: any;
  public quiz?: any;
  public assignment?: any;
  public progress?: any[];
}

// Initialize Lesson model
Lesson.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    sectionId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'sections',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    type: {
      type: DataTypes.ENUM('video', 'text', 'quiz', 'assignment'),
      allowNull: false
    },
    content: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: {}
    },
    duration: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'Duration in minutes'
    },
    order: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    isFree: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  },
  {
    sequelize,
    tableName: 'lessons',
    timestamps: true,
    indexes: [
      {
        fields: ['sectionId']
      },
      {
        fields: ['sectionId', 'order']
      },
      {
        fields: ['type']
      }
    ]
  }
);

export default Lesson;
