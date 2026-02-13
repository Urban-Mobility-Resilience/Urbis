import prisma from '../config/database';

export class SearchHistoryService {
  async getRecentSearches(userId: string, limit: number = 10) {
    const searches = await prisma.searchHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return { searches };
  }

  async saveSearch(userId: string, query: string, resultType?: string, resultData?: any) {
    const search = await prisma.searchHistory.create({
      data: {
        userId,
        query,
        resultType,
        resultData,
      },
    });

    return search;
  }

  async clearHistory(userId: string) {
    await prisma.searchHistory.deleteMany({
      where: { userId },
    });

    return { message: 'Search history cleared successfully' };
  }

  async deleteSearch(id: string, userId: string) {
    const search = await prisma.searchHistory.findFirst({
      where: { id, userId },
    });

    if (!search) {
      return { message: 'Search not found' };
    }

    await prisma.searchHistory.delete({ where: { id } });

    return { message: 'Search deleted successfully' };
  }
}

export default new SearchHistoryService();
