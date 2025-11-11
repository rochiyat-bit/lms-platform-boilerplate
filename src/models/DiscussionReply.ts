import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

// DiscussionReply attributes interface
export interface DiscussionReplyAttributes {
  id: string;
  discussionId: string;
  userId: string;
  content: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Optional fields for creation
export interface DiscussionReplyCreationAttributes extends Optional<DiscussionReplyAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

// DiscussionReply model class
class DiscussionReply extends Model<DiscussionReplyAttributes, DiscussionReplyCreationAttributes> implements DiscussionReplyAttributes {
  public id!: string;
  public discussionId!: string;
  public userId!: string;
  public content!: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations
  public discussion?: any;
  public user?: any;
}

// Initialize DiscussionReply model
DiscussionReply.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    discussionId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'discussions',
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
    content: {
      type: DataTypes.TEXT,
      allowNull: false
    }
  },
  {
    sequelize,
    tableName: 'discussion_replies',
    timestamps: true,
    indexes: [
      {
        fields: ['discussionId']
      },
      {
        fields: ['userId']
      }
    ]
  }
);

export default DiscussionReply;
