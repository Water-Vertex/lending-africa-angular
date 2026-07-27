import { Component, OnInit, AfterViewInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PolicyService } from '../../../../../services/policy.service';
import { Policy } from '../../../../../models/policy.model';

@Component({
  selector: 'app-policy-edit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './policy-edit.html'
})
export class PolicyEdit implements OnInit, AfterViewInit, OnDestroy {
  policyId!: number;
  form: Policy = { title: '', content: '', status: true };
  isLoading: boolean = false;
  isSubmitting: boolean = false;
  errors: { [key: string]: string[] } = {};
  private editorInstance: any;

  constructor(
    private policyService: PolicyService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.policyId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadPolicy();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.loadCKEditor();
    }, 500);
  }

  ngOnDestroy(): void {
    if (this.editorInstance) {
      try { this.editorInstance.destroy(); } catch (e) {}
    }
  }

  loadCKEditor(): void {
    const textarea = document.getElementById('editEditor');
    if (!textarea) {
      setTimeout(() => this.loadCKEditor(), 500);
      return;
    }

    if ((window as any).CKEDITOR) {
      delete (window as any).CKEDITOR;
    }

    const script = document.createElement('script');
    script.src = 'https://cdn.ckeditor.com/4.22.1/standard/ckeditor.js?t=' + Date.now();
    script.async = true;
    script.onload = () => {
      console.log('CKEditor 4.22.1 loaded for edit!');
      setTimeout(() => {
        this.initEditor();
        this.cdr.detectChanges();
      }, 300);
    };
    script.onerror = () => {
      setTimeout(() => this.loadCKEditor(), 2000);
    };
    document.head.appendChild(script);
  }

  initEditor(): void {
    try {
      const CKEDITOR = (window as any).CKEDITOR;
      if (!CKEDITOR) return;

      const textarea = document.getElementById('editEditor');
      if (!textarea) return;

      if (this.editorInstance) {
        try { this.editorInstance.destroy(); } catch (e) {}
        this.editorInstance = null;
      }

      this.editorInstance = CKEDITOR.replace('editEditor', {
        height: 400,
        toolbar: [
          { name: 'basicstyles', items: ['Bold', 'Italic', 'Underline', 'Strike'] },
          { name: 'paragraph', items: ['NumberedList', 'BulletedList', 'Blockquote'] },
          { name: 'links', items: ['Link', 'Unlink'] },
          { name: 'insert', items: ['Table', 'HorizontalRule'] },
          { name: 'styles', items: ['Format'] },
          { name: 'document', items: ['Source'] }
        ],
        format_tags: 'p;h1;h2;h3;h4;h5;h6'
      });

      if (this.form.content) {
        this.editorInstance.setData(this.form.content);
      }

      this.editorInstance.on('change', () => {
        this.form.content = this.editorInstance.getData();
        this.cdr.detectChanges();
      });

      this.cdr.detectChanges();
      console.log('CKEditor edit initialized!');

    } catch (error) {
      console.error('CKEditor init error:', error);
    }
  }

  loadPolicy(): void {
    this.isLoading = true;
    this.cdr.detectChanges();
    
    this.policyService.getPolicy(this.policyId).subscribe({
      next: (res) => {
        this.form = {
          title: res.data.title,
          content: res.data.content || '',
          status: res.data.status ?? true
        };
        this.isLoading = false;
        this.cdr.detectChanges();
        
        if (this.editorInstance) {
          this.editorInstance.setData(this.form.content);
          this.cdr.detectChanges();
        }
      },
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
        this.router.navigate(['/admin/policies']);
      }
    });
  }

  onSubmit(): void {
    if (this.editorInstance) {
      this.form.content = this.editorInstance.getData();
    }

    this.isSubmitting = true;
    this.errors = {};
    this.cdr.detectChanges();

    this.policyService.updatePolicy(this.policyId, this.form).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.cdr.detectChanges();
        this.router.navigate(['/admin/policies']);
      },
      error: (err) => {
        this.isSubmitting = false;
        if (err?.status === 422 && err?.error?.errors) {
          this.errors = err.error.errors;
        } else {
          this.errors = { general: [err?.error?.message || 'Failed to update policy'] };
        }
        this.cdr.detectChanges();
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/admin/policies']);
  }
}