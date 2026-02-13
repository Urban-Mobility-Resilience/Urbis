import prisma from '../config/database';
import { NotFoundError } from '../utils/errors';

export class IssueService {
  async getIssues(userId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [issues, total] = await Promise.all([
      prisma.issueReport.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.issueReport.count({ where: { userId } }),
    ]);

    return {
      issues,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async createIssue(userId: string, data: {
    issueType: string;
    title: string;
    description?: string;
    latitude: number;
    longitude: number;
    locationAddress?: string;
    photos?: string[];
    priority?: string;
  }) {
    const issue = await prisma.issueReport.create({
      data: {
        userId,
        issueType: data.issueType,
        title: data.title,
        description: data.description,
        latitude: data.latitude,
        longitude: data.longitude,
        locationAddress: data.locationAddress,
        photos: data.photos || [],
        priority: data.priority || 'medium',
      },
    });

    return issue;
  }

  async getIssueById(id: string, userId: string) {
    const issue = await prisma.issueReport.findFirst({
      where: { id, userId },
    });

    if (!issue) {
      throw new NotFoundError('Issue report not found');
    }

    return issue;
  }

  async updateIssue(id: string, userId: string, data: {
    title?: string;
    description?: string;
    status?: string;
  }) {
    const issue = await prisma.issueReport.findFirst({
      where: { id, userId },
    });

    if (!issue) {
      throw new NotFoundError('Issue report not found');
    }

    const updated = await prisma.issueReport.update({
      where: { id },
      data,
    });

    return updated;
  }

  async deleteIssue(id: string, userId: string) {
    const issue = await prisma.issueReport.findFirst({
      where: { id, userId },
    });

    if (!issue) {
      throw new NotFoundError('Issue report not found');
    }

    await prisma.issueReport.delete({ where: { id } });

    return { message: 'Issue report deleted successfully' };
  }

  async uploadPhotos(files: Express.Multer.File[]): Promise<string[]> {
    // In development, return local paths
    // In production, upload to S3 and return URLs
    const photoUrls = files.map(
      (file) => `/uploads/issues/${file.filename}`
    );

    return photoUrls;
  }
}

export default new IssueService();
