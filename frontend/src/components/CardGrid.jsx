import React from 'react';
import Card from './Card';
import { ADMIN, USER, temNivel } from '../utils/perfis';
import {
  ClipboardDocumentListIcon,
  CalendarDaysIcon,
  BookOpenIcon,
  CalendarIcon,
  LifebuoyIcon,
  UserGroupIcon,
  ChartBarIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';

const CardGrid = () => {
  const userJson = localStorage.getItem('user');
  const user = userJson ? JSON.parse(userJson) : null;
  const cargo = user?.cargo || null;

  const allCards = [
    {
      title: 'Relatórios Situacionais',
      to: '/relatorios-situacionais',
      icon: DocumentTextIcon,
      inDevelopment: false,
      minRole: USER
    },
    {
      title: 'Marcação de Serviços',
      to: '/agendamento',
      icon: CalendarDaysIcon,
      inDevelopment: false,
      minRole: USER
    },
    {
      title: 'Suporte e Feedback',
      to: '/suporte-feedback',
      icon: LifebuoyIcon,
      inDevelopment: false,
      minRole: USER
    },
    {
      title: 'Materiais Educativos',
      to: '/materiais-educativos',
      icon: BookOpenIcon,
      inDevelopment: false,
      minRole: USER
    },
    {
      title: 'Cronograma e Calendário',
      to: '/cronograma',
      icon: CalendarIcon,
      inDevelopment: false,
      minRole: USER
    },
    {
      title: 'Painel Administrativo',
      to: '/admin',
      icon: ChartBarIcon,
      inDevelopment: false,
      minRole: ADMIN
    },
  ];

  const filteredCards = allCards.filter(card => {
    const roleOk = temNivel(user, card.minRole);
    const cargoOk = card.allowedCargos && card.allowedCargos.includes(cargo);
    return roleOk || cargoOk;
  });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
      {filteredCards.map((card, index) => {
        const staggerClass = `stagger-${(index % 6) + 1}`;
        return (
          <Card key={index} {...card} className={`rise-fade ${staggerClass}`} />
        );
      })}
    </div>
  );
};

export default CardGrid;