import { FormControl } from '@angular/forms';

export interface SelectFileForm {
  objectName: FormControl<string>;
  fileName: FormControl<string>;
  checked: FormControl<boolean>;
  visible: FormControl<boolean>;
}
