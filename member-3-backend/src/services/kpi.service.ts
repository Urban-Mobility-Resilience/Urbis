import prisma from '../config/database';

export class KPIService {
  async getKPIs() {
    // Get active users count
    const activeUsersCount = await prisma.user.count({
      where: { isActive: true },
    });

    // Get total trips
    const totalTrips = await prisma.trip.count();

    // Get open issues
    const openIssues = await prisma.issueReport.count({
      where: { status: 'open' },
    });

    // Get reports count
    const reportsCount = await prisma.report.count();

    // Calculate some deltas (mock for now - would compare with last week in production)
    const getRandomDelta = () => (Math.random() * 20 - 10).toFixed(1);

    return {
      kpis: [
        {
          id: 'active-devices',
          title: 'Active Devices',
          value: activeUsersCount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','),
          delta: parseFloat(getRandomDelta()),
          subtitle: 'Compared to last week',
        },
        {
          id: 'total-trips',
          title: 'Total Trips',
          value: totalTrips.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','),
          delta: parseFloat(getRandomDelta()),
          subtitle: 'Trip logs',
        },
        {
          id: 'open-issues',
          title: 'Open Issues',
          value: openIssues.toString(),
          delta: parseFloat(getRandomDelta()),
          subtitle: 'Reported this week',
        },
        {
          id: 'reports-generated',
          title: 'Reports',
          value: reportsCount.toString(),
          delta: parseFloat(getRandomDelta()),
          subtitle: 'System reports',
        },
      ],
    };
  }

  async getTimeseries() {
    // Mock timeseries data - would fetch from real metrics in production
    const hours = Array.from({ length: 24 }, (_, i) => i);
    const timeseries = hours.map((hour) => ({
      name: `${hour.toString().padStart(2, '0')}:00`,
      value: Math.floor(Math.random() * 50) + 20,
    }));

    return { timeseries };
  }

  async getAnomalies() {
    // Return empty for now - would implement anomaly detection later
    return {
      anomalies: [],
    };
  }
}

export default new KPIService();
