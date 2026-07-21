import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from '../config/database';

// Certificate attributes interface
export interface CertificateAttributes {
  id: string;
  enrollmentId: string;
  certificateNumber: string;
  issuedAt: Date;
  pdfUrl?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Optional fields for creation
export interface CertificateCreationAttributes extends Optional<CertificateAttributes, 'id' | 'issuedAt' | 'createdAt' | 'updatedAt'> {}

// Certificate model class
class Certificate extends Model<CertificateAttributes, CertificateCreationAttributes> implements CertificateAttributes {
  public id!: string;
  public enrollmentId!: string;
  public certificateNumber!: string;
  public issuedAt!: Date;
  public pdfUrl?: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations
  public enrollment?: any;
}

// Initialize Certificate model
Certificate.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    enrollmentId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      references: {
        model: 'enrollments',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    certificateNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    issuedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    pdfUrl: {
      type: DataTypes.STRING,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'certificates',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['certificateNumber']
      },
      {
        fields: ['enrollmentId']
      }
    ]
  }
);

export default Certificate;
