import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

// Category attributes interface
export interface CategoryAttributes {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Optional fields for creation
export interface CategoryCreationAttributes extends Optional<CategoryAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

// Category model class
class Category extends Model<CategoryAttributes, CategoryCreationAttributes> implements CategoryAttributes {
  public id!: string;
  public name!: string;
  public slug!: string;
  public description?: string;
  public icon?: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations
  public courses?: any[];
}

// Initialize Category model
Category.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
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
    icon: {
      type: DataTypes.STRING,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'categories',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['slug']
      }
    ]
  }
);

export default Category;
