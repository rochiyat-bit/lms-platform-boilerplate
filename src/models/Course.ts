import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

// Course attributes interface
export interface CourseAttributes {
  id: string;
  instructorId: string;
  categoryId: string;
  title: string;
  slug: string;
  description?: string;
  thumbnail?: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  status: 'draft' | 'published' | 'archived';
  price: number;
  duration?: number;
  language?: string;
  requirements?: string;
  learningOutcomes?: string;
  views: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// Optional fields for creation
export interface CourseCreationAttributes extends Optional<CourseAttributes, 'id' | 'price' | 'views' | 'status' | 'createdAt' | 'updatedAt'> {}

// Course model class
class Course extends Model<CourseAttributes, CourseCreationAttributes> implements CourseAttributes {
  public id!: string;
  public instructorId!: string;
  public categoryId!: string;
  public title!: string;
  public slug!: string;
  public description?: string;
  public thumbnail?: string;
  public level!: 'beginner' | 'intermediate' | 'advanced';
  public status!: 'draft' | 'published' | 'archived';
  public price!: number;
  public duration?: number;
  public language?: string;
  public requirements?: string;
  public learningOutcomes?: string;
  public views!: number;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations
  public instructor?: any;
  public category?: any;
  public sections?: any[];
  public enrollments?: any[];
}

// Initialize Course model
Course.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    instructorId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    categoryId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'categories',
        key: 'id'
      },
      onDelete: 'RESTRICT'
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    slug: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    thumbnail: {
      type: DataTypes.STRING,
      allowNull: true
    },
    level: {
      type: DataTypes.ENUM('beginner', 'intermediate', 'advanced'),
      allowNull: false,
      defaultValue: 'beginner'
    },
    status: {
      type: DataTypes.ENUM('draft', 'published', 'archived'),
      allowNull: false,
      defaultValue: 'draft'
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0
    },
    duration: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'Duration in minutes'
    },
    language: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: 'English'
    },
    requirements: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    learningOutcomes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    views: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    }
  },
  {
    sequelize,
    tableName: 'courses',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['slug']
      },
      {
        fields: ['instructorId']
      },
      {
        fields: ['categoryId']
      },
      {
        fields: ['status']
      },
      {
        fields: ['level']
      }
    ]
  }
);

export default Course;
