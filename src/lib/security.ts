import type { Connection, Network, Security } from '../types';

const WEAK_SECURITY: Partial<Record<Security, string>> = {
  open: 'Sua rede está aberta: qualquer pessoa por perto pode entrar. Ative a senha com WPA2 ou WPA3.',
  wep: 'Sua rede usa WEP, que é quebrado em minutos. Mude para WPA2 ou WPA3.',
  wpa: 'Sua rede usa WPA antigo. Mude para WPA2 ou WPA3.',
};

export function hasWps(conn: Connection, networks: Network[]): boolean {
  return networks.some((n) => n.bssid === conn.bssid && n.wps);
}

export function securityIssues(conn: Connection, networks: Network[]): string[] {
  const issues: string[] = [];
  const weak = WEAK_SECURITY[conn.security];
  if (weak) issues.push(weak);
  if (hasWps(conn, networks)) {
    issues.push('O WPS está ligado no roteador e facilita invasões. Desligue-o.');
  }
  const openTwin = networks.some((n) => n.ssid === conn.ssid && n.security === 'open');
  if (openTwin && conn.security !== 'open') {
    issues.push('Há uma rede aberta com o mesmo nome da sua. Confira se ela é sua antes de usar.');
  }
  return issues;
}

export function wasVerified(conn: Connection, networks: Network[]): boolean {
  return conn.security !== 'unknown' && networks.some((n) => n.bssid === conn.bssid);
}

export function verifiedIssues(conn: Connection, networks: Network[]): string[] | null {
  const issues = securityIssues(conn, networks);
  return issues.length || wasVerified(conn, networks) ? issues : null;
}
