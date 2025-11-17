import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  bussinessIcon = 'assets/accomation/images/loginPlan/icons/bussiness.png';
  accouningIcon = 'assets/accomation/images/loginPlan/icons/accouting.png';

  designationOptions: any[] = [
    {
      icon: 'assets/accomation/images/loginPlan/icons/bussiness.png',
      justify: 'Left',
      name: 'Owner'
    },
    {
      icon: 'assets/accomation/images/loginPlan/icons/accouting.png',
      justify: 'left',
      name: 'Accountant'
    },
    {
      icon: 'assets/accomation/images/loginPlan/icons/accouting.png',
      justify: 'left',
      name: 'Other'
    }
  ];

  softwareOptions: any[] = [
    {
      icon: 'assets/accomation/images/loginPlan/icons/image1.png',
      justify: 'center',
      name: 'Tally'
    },
    {
      icon: 'assets/accomation/images/loginPlan/icons/saral_Ac.png',
      justify: 'center',
      name: 'SARAL Ac'
    },
    {
      icon: 'assets/accomation/images/loginPlan/icons/falcon_i.png',
      justify: 'center',
      name: 'Falcon I'
    },
    {
      icon: '',
      justify: 'center',
      name: 'Other'
    }
  ];

  accountingInformationOptions1: any[] = [
    {
      value: '<5000',
      name: '<5'
    },
    {
      value: '5000-10000',
      name: '5-10'
    },
    {
      value: '10000-20000',
      name: '10-20'
    },
    {
      value: '>20000',
      name: '>20'
    }
  ];

  transactionVolumeOptions: any[] = [
    {
      value: '<5000',
      name: '<5k'
    },
    {
      value: '5000-10000',
      name: '5-10k'
    },
    {
      value: '10000-20000',
      name: '10-20k'
    },
    {
      value: '>20000',
      name: '>20k'
    }
  ];

  accountingInformationOptions: any[] = [
    {
      value: '<5',
      name: '<5'
    },
    {
      value: '5-10',
      name: '5-10'
    },
    {
      value: '10-20',
      name: '10-20'
    },
    {
      value: '>20',
      name: '>20'
    }
  ];

  routeItems: any[] = [
    {
      label: 'registration'
    },
    {
      label: 'information'
    },
    {
      label: 'planPricing'
    },
    {
      label: 'Confomration'
    }
  ];

  constructor() {}
}
