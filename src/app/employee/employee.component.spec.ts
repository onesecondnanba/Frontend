import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { EmployeeComponent } from './employee.component';
import { EmployeeService } from '../shared/employee.service';
import { of, throwError } from 'rxjs';
import Swal from 'sweetalert2';

fdescribe('EmployeeComponent', () => {
  let component: EmployeeComponent;
  let fixture: ComponentFixture<EmployeeComponent>;
  let employeeService: jasmine.SpyObj<EmployeeService>;

  const mockEmployee = {
    _id: '1',
    empno: 'EMP001',
    empname: 'John Doe',
    jobrole: 'Developer',
    salary: "50000",
    email: 'john@test.com',
    phone: '1234567890'
  };

  beforeEach(() => {
    const spy = jasmine.createSpyObj('EmployeeService', ['getEmployeeList', 'postEmployee', 'putEmployee', 'deleteEmployee']);
    // Set default return values for spy methods
    spy.getEmployeeList.and.returnValue(of([]));
    spy.postEmployee.and.returnValue(of({}));
    spy.putEmployee.and.returnValue(of({}));
    spy.deleteEmployee.and.returnValue(of({}));
    
    TestBed.configureTestingModule({
      declarations: [EmployeeComponent],
      imports: [ReactiveFormsModule, HttpClientTestingModule],
      providers: [
        { provide: EmployeeService, useValue: spy }
      ]
    });

    fixture = TestBed.createComponent(EmployeeComponent);
    component = fixture.componentInstance;
    employeeService = TestBed.inject(EmployeeService) as jasmine.SpyObj<EmployeeService>;
    fixture.detectChanges(); // Add this to trigger initial lifecycle hooks
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the form', () => {
    expect(component.empForm).toBeDefined();
    expect(component.empForm.get('empno')).toBeDefined();
    expect(component.empForm.get('empname')).toBeDefined();
    expect(component.empForm.get('jobrole')).toBeDefined();
    expect(component.empForm.get('salary')).toBeDefined();
    expect(component.empForm.get('email')).toBeDefined();
    expect(component.empForm.get('phone')).toBeDefined();
  });

  // Modify the load employees test to properly handle the Observable
  it('should load employees on init', () => {
    const mockEmployees = [mockEmployee];
    employeeService.getEmployeeList.and.returnValue(of(mockEmployees));
    
    component.ngOnInit();
    fixture.detectChanges();
    
    expect(employeeService.getEmployeeList).toHaveBeenCalled();
    expect(component.employees).toEqual(mockEmployees);
  });

  it('should reset form on add employee', () => {
    const formResetSpy = spyOn(component.empForm, 'reset');
    
    component.onAddEmployee();
    
    expect(component.editMode).toBeFalse();
    expect(formResetSpy).toHaveBeenCalled();
  });

  it('should set up edit mode correctly', () => {
    component.onEditEmployee(mockEmployee);
    
    expect(component.editMode).toBeTrue();
    expect(component.selectedEmployee).toEqual(mockEmployee);
    expect(component.empForm.value).toEqual(mockEmployee);
  });

  it('should handle form submission in add mode', () => {
    component.empForm.patchValue(mockEmployee);
    employeeService.postEmployee.and.returnValue(of({}));
    const swalSpy = spyOn(Swal, 'fire');
    
    component.onEmpSubmit();
    
    expect(employeeService.postEmployee).toHaveBeenCalledWith(mockEmployee);
    expect(swalSpy).toHaveBeenCalledWith('Submitted', 'New Employee Added', 'success');
  });

  it('should handle form submission in edit mode', () => {
    component.editMode = true;
    component.selectedEmployee = mockEmployee;
    component.empForm.patchValue(mockEmployee);
    employeeService.putEmployee.and.returnValue(of({}));
    const swalSpy = spyOn(Swal, 'fire');
    
    component.onEmpSubmit();
    
    expect(employeeService.putEmployee).toHaveBeenCalledWith(mockEmployee, mockEmployee._id);
    expect(swalSpy).toHaveBeenCalledWith('Updated', 'Employee Details Updated', 'success');
  });

  it('should handle employee deletion', async () => {
    const swalSpy = spyOn(Swal, 'fire').and.returnValue(Promise.resolve({ isConfirmed: true, isDenied: false, isDismissed: false } as any));
    employeeService.deleteEmployee.and.returnValue(of({}));
    
    await component.onDeleteEmployee('1');
    
    expect(employeeService.deleteEmployee).toHaveBeenCalledWith('1');
    expect(swalSpy).toHaveBeenCalledWith('Deleted!', 'Employee has been deleted.', 'success');
  });

  // it('should handle API errors', () => {
  //   employeeService.postEmployee.and.returnValue(throwError(() => new Error('API Error')));
  //   const swalSpy = spyOn(Swal, 'fire');
  //   component.empForm.patchValue(mockEmployee);
    
  //   component.onEmpSubmit();
    
  //   expect(swalSpy).toHaveBeenCalledWith({
  //     icon: 'error',
  //     title: 'Oops...',
  //     text: 'INVALID DETAILS !'
  //   });
  // });

  it('should validate required fields', () => {
    component.empForm.controls['empname'].setValue('');
    component.empForm.controls['empname'].markAsTouched();
    
    expect(component.empForm.controls['empname'].errors?.['required']).toBeTruthy();
  });

  it('should validate email format', () => {
    component.empForm.controls['email'].setValue('invalid-email');
    
    expect(component.empForm.controls['email'].errors?.['email']).toBeTruthy();
  });

  it('should validate phone number format', () => {
    component.empForm.controls['phone'].setValue('123');
    
    expect(component.empForm.controls['phone'].errors?.['minlength']).toBeTruthy();
  });

  // Add test for error handling in getEmployees
  it('should handle error when loading employees', () => {
    const consoleWarnSpy = spyOn(console, 'warn');
    employeeService.getEmployeeList.and.returnValue(throwError(() => new Error('API Error')));
    
    component.ngOnInit();
    fixture.detectChanges();
    
    expect(consoleWarnSpy).toHaveBeenCalled();
  });
});
