import prisma from '../config/database';
import { NotFoundError } from '../utils/errors';

export class SettingsService {
  async getSettings() {
    const settings = await prisma.systemSetting.findMany({
      orderBy: { key: 'asc' },
    });

    return {
      settings: settings.map((setting) => ({
        key: setting.key,
        value: setting.value,
        description: setting.description,
        updatedAt: setting.updatedAt,
      })),
    };
  }

  async getSetting(key: string) {
    const setting = await prisma.systemSetting.findUnique({
      where: { key },
    });

    if (!setting) {
      throw new NotFoundError('Setting not found');
    }

    return {
      key: setting.key,
      value: setting.value,
      description: setting.description,
      updatedAt: setting.updatedAt,
    };
  }

  async updateSettings(data: Array<{ key: string; value: any }>, updatedBy?: string) {
    const updatedSettings = await Promise.all(
      data.map((setting) =>
        prisma.systemSetting.upsert({
          where: { key: setting.key },
          update: {
            value: setting.value,
            updatedBy,
          },
          create: {
            key: setting.key,
            value: setting.value,
            updatedBy,
          },
        })
      )
    );

    return {
      message: 'Settings updated successfully',
      settings: updatedSettings,
    };
  }

  async updateSetting(key: string, value: any, updatedBy?: string) {
    const setting = await prisma.systemSetting.upsert({
      where: { key },
      update: {
        value,
        updatedBy,
      },
      create: {
        key,
        value,
        updatedBy,
      },
    });

    return setting;
  }
}

export default new SettingsService();
