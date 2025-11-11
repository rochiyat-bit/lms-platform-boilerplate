import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

// Assignment attributes interface
export interface AssignmentAttributes {
  id: string;
  lessonId: string;
  title: string;
  description?: string;
  instructions?: string;
  dueDate?: Date;
  maxScore: number;
  attachments?: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

// Optional fields for creation
export interface AssignmentCreationAttributes extends Optional<AssignmentAttributes, 'id' | 'maxScore' | 'createdAt' | 'updatedAt'> {}

// Assignment model class
class Assignment extends Model<AssignmentAttributes, AssignmentCreationAttributes> implements AssignmentAttributes {
  public id!: string;
  public lessonId!: string;
  public title!: string;
  public description?: string;
  public instructions?: string;
  public dueDate?: Date;
  public maxScore!: number;
  public attachments?: string[];

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations
  public lesson?: any;
  public submissions?: any[];
}

// Initialize Assignment model
Assignment.init(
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
    instructions: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    dueDate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    maxScore: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 100
    },
    attachments: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: []
    }
  },
  {
    sequelize,
    tableName: 'assignments',
    timestamps: true,
    indexes: [
      {
        fields: ['lessonId']
      }
    ]
  }
);

export default Assignment;
