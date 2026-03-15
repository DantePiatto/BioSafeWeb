import { RolEnum } from "../enums/rol-enum";

export interface NavItem {
  label: string;
  icon: string;              
  link?: string | string[];   
  exact?: boolean;           
  roles?: RolEnum[];
  pill?: boolean;    
  children?: NavItem[];        
}
