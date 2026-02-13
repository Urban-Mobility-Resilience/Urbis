import prisma from '../config/database';
import { NotFoundError } from '../utils/errors';

export class ReportService {
  async getReports(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [reports, total] = await Promise.all([
      prisma.report.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.report.count(),
    ]);

    // Format file size for display
    const formattedReports = reports.map((report) => ({
      id: report.id,
      title: report.title,
      type: report.type,
      date: report.generatedAt?.toISOString().split('T')[0] || report.createdAt.toISOString().split('T')[0],
      author: report.generatedBy || 'System AI',
      format: report.format,
      status: report.status,
      size: report.fileSizeBytes
        ? `${(Number(report.fileSizeBytes) / 1048576).toFixed(1)} MB`
        : 'Pending',
    }));

    return {
      reports: formattedReports,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getReportById(id: string) {
    const report = await prisma.report.findUnique({
      where: { id },
    });

    if (!report) {
      throw new NotFoundError('Report not found');
    }

    return report;
  }

  async createReport(data: {
    title: string;
    type: string;
    format: string;
    generatedBy?: string;
  }) {
    const report = await prisma.report.create({
      data: {
        title: data.title,
        type: data.type,
        format: data.format,
        status: 'Generating',
        generatedBy: data.generatedBy,
      },
    });

    // In production, trigger actual report generation here
    // For now, just return the created report
    return report;
  }

  async deleteReport(id: string) {
    const report = await prisma.report.findUnique({
      where: { id },
    });

    if (!report) {
      throw new NotFoundError('Report not found');
    }

    await prisma.report.delete({
      where: { id },
    });

    return { message: 'Report deleted successfully' };
  }
}

export default new ReportService();
