import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

// AssignmentSubmission attributes interface
export interface AssignmentSubmissionAttributes {
  id: string;
  assignmentId: string;
  studentId: string;
  content?: string;
  attachments?: string[];
  submittedAt: Date;
  grade?: number;
  feedback?: string;
  gradedAt?: Date;
  gradedBy?: string;
  status: 'submitted' | 'graded' | 'late';
  createdAt?: Date;
  updatedAt?: Date;
}

// Optional fields for creation
export interface AssignmentSubmissionCreationAttributes extends Optional<AssignmentSubmissionAttributes, 'id' | 'submittedAt' | 'status' | 'createdAt' | 'updatedAt'> {}

// AssignmentSubmission model class
class AssignmentSubmission extends Model<AssignmentSubmissionAttributes, AssignmentSubmissionCreationAttributes> implements AssignmentSubmissionAttributes {
  public id!: string;
  public assignmentId!: string;
  public studentId!: string;
  public content?: string;
  public attachments?: string[];
  public submittedAt!: Date;
  public grade?: number;
  public feedback?: string;
  public gradedAt?: Date;
  public gradedBy?: string;
  public status!: 'submitted' | 'graded' | 'late';

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations
  public assignment?: any;
  public student?: any;
  public grader?: any;
}

// Initialize AssignmentSubmission model
AssignmentSubmission.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    assignmentId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'assignments',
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
    content: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    attachments: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: []
    },
    submittedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    grade: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true
    },
    feedback: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    gradedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    gradedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    status: {
      type: DataTypes.ENUM('submitted', 'graded', 'late'),
      allowNull: false,
      defaultValue: 'submitted'
    }
  },
  {
    sequelize,
    tableName: 'assignment_submissions',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['assignmentId', 'studentId']
      },
      {
        fields: ['assignmentId']
      },
      {
        fields: ['studentId']
      },
      {
        fields: ['status']
      }
    ]
  }
);

export default AssignmentSubmission;
