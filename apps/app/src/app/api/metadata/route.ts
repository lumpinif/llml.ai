import { geolocation, ipAddress } from '@vercel/functions';
import { type NextRequest, NextResponse, userAgent } from 'next/server';

export async function GET(request: NextRequest) {
  const ip = ipAddress(request) || ipAddress(request) || '127.0.0.1';
  const geo = geolocation(request) || {};
  const { device, browser, os } = userAgent(request);

  const visitorInfo = {
    ip: ip,
    city: decodeURIComponent(geo.city || 'Local City'),
    country: geo.country || 'Local Country',
    browser: browser.name || 'Unknown',
    os: os.name || 'Unknown',
    device: device.type || 'Unknown',
  };

  return NextResponse.json(visitorInfo);
}
