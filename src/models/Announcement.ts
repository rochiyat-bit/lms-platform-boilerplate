import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

// Announcement attributes interface
export interface AnnouncementAttributes {
  id: string;
  courseId: string;
  instructorId: string;
  title: string;
  content: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Optional fields for creation
export interface AnnouncementCreationAttributes extends Optional<AnnouncementAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

// Announcement model class
class Announcement extends Model<AnnouncementAttributes, AnnouncementCreationAttributes> implements AnnouncementAttributes {
  public id!: string;
  public courseId!: string;
  public instructorId!: string;
  public title!: string;
  public content!: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations
  public course?: any;
  public instructor?: any;
}

// Initialize Announcement model
Announcement.init(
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
    instructorId: {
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
    }
  },
  {
    sequelize,
    tableName: 'announcements',
    timestamps: true,
    indexes: [
      {
        fields: ['courseId']
      },
      {
        fields: ['instructorId']
      }
    ]
  }
);

export default Announcement;
