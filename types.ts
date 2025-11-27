import React from 'react';

export enum AppRoute {
  DASHBOARD = 'DASHBOARD',
  EXTRACTOR = 'EXTRACTOR',
  LANDING_BUILDER = 'LANDING_BUILDER',
  WEB_APP_BUILDER = 'WEB_APP_BUILDER',
  SAAS_BUILDER = 'SAAS_BUILDER',
  SOFTWARE_DEVELOPER = 'SOFTWARE_DEVELOPER',
  PROJECT_MANAGER = 'PROJECT_MANAGER'
}

export interface ToolConfig {
  id: AppRoute;
  title: string;
  description: string;
  icon: React.ElementType;
  color: string;
}

export interface GeneratedResult {
  type: 'text' | 'code';
  content: string;
}