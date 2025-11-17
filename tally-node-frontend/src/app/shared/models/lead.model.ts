import { FormControlType } from './common.model';

export interface ILead {
  id: number;
  leadName: string;
  leadEmail: string;
  leadPhone: string;
  crmLink: string;
  gst: string;
}

export interface ILeadForm extends FormControlType<ILead> {}
