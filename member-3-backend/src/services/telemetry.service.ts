import prisma from '../config/database';

export class TelemetryService {
  async logEvent(userId: string | undefined, eventName: string, eventData?: any, deviceInfo?: any) {
    const event = await prisma.telemetryEvent.create({
      data: {
        userId,
        eventName,
        eventData,
        deviceInfo,
      },
    });

    return event;
  }

  async logEvents(userId: string | undefined, events: Array<{
    eventName: string;
    eventData?: any;
    deviceInfo?: any;
  }>) {
    const createdEvents = await prisma.telemetryEvent.createMany({
      data: events.map((event) => ({
        userId,
        eventName: event.eventName,
        eventData: event.eventData,
        deviceInfo: event.deviceInfo,
      })),
    });

    return {
      message: 'Events logged successfully',
      count: createdEvents.count,
    };
  }
}

export default new TelemetryService();
