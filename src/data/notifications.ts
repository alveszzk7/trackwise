export type NotifKind = 'alert' | 'maintenance' | 'finance' | 'trip';

export type Notif = {
  id: string;
  kind: NotifKind;
  title: string;
  desc: string;
  when: string;
  unread: boolean;
};

export const notifications: Notif[] = [
  { id: 'n1', kind: 'alert', title: 'Excesso de velocidade · BWL-9C02', desc: '104 km/h em via de 80 · BR-101', when: 'há 6 min', unread: true },
  { id: 'n2', kind: 'maintenance', title: 'Manutenção vencida · JHR-4420', desc: 'Revisão atrasada há 3 dias', when: 'há 2 h', unread: true },
  { id: 'n3', kind: 'finance', title: 'Conta a pagar · Financiamento', desc: 'Parcela de R$ 13.050 vence em 06/09', when: 'hoje', unread: true },
  { id: 'n4', kind: 'trip', title: 'Viagem concluída · SP → Curitiba', desc: '408 km · Marcos Rocha', when: '08:12', unread: false },
  { id: 'n5', kind: 'alert', title: 'Sinal de GPS perdido · JHR-4420', desc: 'Sem transmissão há 42 min', when: 'ontem', unread: false },
  { id: 'n6', kind: 'finance', title: 'Frete recebido · RJ → BH', desc: '+ R$ 6.150 · PIX', when: 'ontem', unread: false },
];

export const unreadCount = notifications.filter((n) => n.unread).length;
