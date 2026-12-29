import type { Security } from '../types';

export type QrProtection = 'wpa2' | 'wep' | 'open';

export function qrProtection(security: Security | undefined): QrProtection {
  if (security === 'open' || security === 'owe') return 'open';
  return security === 'wep' ? 'wep' : 'wpa2';
}

const escapeField = (value: string) => value.replace(/[\\;,:"]/g, '\\$&');

function authType(security: Security, password: string): 'WPA' | 'WEP' | 'nopass' {
  if (security === 'open' || security === 'owe') return 'nopass';
  if (security === 'wep') return 'WEP';
  return security === 'unknown' && !password ? 'nopass' : 'WPA';
}

export function wifiQrPayload(ssid: string, password: string, security: Security): string {
  const type = authType(security, password);
  const secret = type === 'nopass' ? '' : `P:${escapeField(password)};`;
  return `WIFI:T:${type};S:${escapeField(ssid)};${secret};`;
}
