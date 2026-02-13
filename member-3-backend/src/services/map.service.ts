import prisma from '../config/database';

export class MapService {
  async getMapData() {
    // Get recent issue reports to show as map points
    const issues = await prisma.issueReport.findMany({
      take: 50,
      orderBy: { createdAt: 'desc' },
      where: {
        status: { in: ['open', 'in_progress'] },
      },
    });

    // Convert issues to map points
    const points = issues.map((issue) => ({
      id: `ISSUE-${issue.id.substring(0, 8)}`,
      lat: issue.latitude,
      lng: issue.longitude,
      label: issue.title,
      value: issue.priority === 'critical' ? 100 : issue.priority === 'high' ? 75 : 50,
      type: issue.issueType === 'traffic' ? 'traffic' : 'sensor',
    }));

    // Add some static hub points for Bengaluru (famous landmarks)
    const staticHubs = [
      {
        id: 'HUB-1024',
        lat: 12.9716,
        lng: 77.5946,
        label: 'Silk Board Interchange',
        value: 92,
        type: 'hub',
      },
      {
        id: 'HUB-1025',
        lat: 12.9591,
        lng: 77.6381,
        label: 'Indiranagar Hub',
        value: 78,
        type: 'hub',
      },
      {
        id: 'SNS-004',
        lat: 12.9878,
        lng: 77.5985,
        label: 'MG Road Station',
        value: 45,
        type: 'sensor',
      },
      {
        id: 'SNS-005',
        lat: 13.0285,
        lng: 77.5891,
        label: 'Hebbal Flyover',
        value: 160,
        type: 'sensor',
      },
    ];

    return {
      points: [...staticHubs, ...points],
    };
  }
}

export default new MapService();
