import prisma from '../config/database';

export class PreferencesService {
  async getPreferences(userId: string) {
    let preferences = await prisma.userPreferences.findUnique({
      where: { userId },
    });

    if (!preferences) {
      // Create default preferences
      preferences = await prisma.userPreferences.create({
        data: {
          userId,
          units: 'metric',
          theme: 'auto',
          language: 'en',
          notificationsEnabled: true,
        },
      });
    }

    return preferences;
  }

  async updatePreferences(userId: string, data: {
    units?: string;
    theme?: string;
    language?: string;
    notificationsEnabled?: boolean;
    defaultMode?: string;
  }) {
    const preferences = await prisma.userPreferences.upsert({
      where: { userId },
      update: data,
      create: {
        userId,
        ...data,
      },
    });

    return preferences;
  }
}

export default new PreferencesService();
