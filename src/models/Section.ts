import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

// Section attributes interface
export interface SectionAttributes {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  order: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// Optional fields for creation
export interface SectionCreationAttributes extends Optional<SectionAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

// Section model class
class Section extends Model<SectionAttributes, SectionCreationAttributes> implements SectionAttributes {
  public id!: string;
  public courseId!: string;
  public title!: string;
  public description?: string;
  public order!: number;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations
  public course?: any;
  public lessons?: any[];
}

// Initialize Section model
Section.init(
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
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    order: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    }
  },
  {
    sequelize,
    tableName: 'sections',
    timestamps: true,
    indexes: [
      {
        fields: ['courseId']
      },
      {
        fields: ['courseId', 'order']
      }
    ]
  }
);

export default Section;
