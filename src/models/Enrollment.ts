import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

// Enrollment attributes interface
export interface EnrollmentAttributes {
  id: string;
  studentId: string;
  courseId: string;
  enrolledAt: Date;
  completedAt?: Date;
  progress: number;
  status: 'active' | 'completed' | 'dropped';
  certificateIssued: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

// Optional fields for creation
export interface EnrollmentCreationAttributes extends Optional<EnrollmentAttributes, 'id' | 'enrolledAt' | 'progress' | 'status' | 'certificateIssued' | 'createdAt' | 'updatedAt'> {}

// Enrollment model class
class Enrollment extends Model<EnrollmentAttributes, EnrollmentCreationAttributes> implements EnrollmentAttributes {
  public id!: string;
  public studentId!: string;
  public courseId!: string;
  public enrolledAt!: Date;
  public completedAt?: Date;
  public progress!: number;
  public status!: 'active' | 'completed' | 'dropped';
  public certificateIssued!: boolean;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations
  public student?: any;
  public course?: any;
  public lessonProgress?: any[];
  public certificate?: any;
}

// Initialize Enrollment model
Enrollment.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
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
    courseId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'courses',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    enrolledAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    progress: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
        max: 100
      }
    },
    status: {
      type: DataTypes.ENUM('active', 'completed', 'dropped'),
      allowNull: false,
      defaultValue: 'active'
    },
    certificateIssued: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  },
  {
    sequelize,
    tableName: 'enrollments',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['studentId', 'courseId']
      },
      {
        fields: ['studentId']
      },
      {
        fields: ['courseId']
      },
      {
        fields: ['status']
      }
    ]
  }
);

export default Enrollment;
