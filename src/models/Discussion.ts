import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

// Discussion attributes interface
export interface DiscussionAttributes {
  id: string;
  courseId: string;
  userId: string;
  title: string;
  content: string;
  isPinned: boolean;
  isResolved: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

// Optional fields for creation
export interface DiscussionCreationAttributes extends Optional<DiscussionAttributes, 'id' | 'isPinned' | 'isResolved' | 'createdAt' | 'updatedAt'> {}

// Discussion model class
class Discussion extends Model<DiscussionAttributes, DiscussionCreationAttributes> implements DiscussionAttributes {
  public id!: string;
  public courseId!: string;
  public userId!: string;
  public title!: string;
  public content!: string;
  public isPinned!: boolean;
  public isResolved!: boolean;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations
  public course?: any;
  public user?: any;
  public replies?: any[];
}

// Initialize Discussion model
Discussion.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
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
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    isPinned: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    isResolved: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  },
  {
    sequelize,
    tableName: 'discussions',
    timestamps: true,
    indexes: [
      {
        fields: ['courseId']
      },
      {
        fields: ['userId']
      },
      {
        fields: ['isPinned']
      },
      {
        fields: ['isResolved']
      }
    ]
  }
);

export default Discussion;
