import { Component, AfterViewInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AgreementService } from '../../../../../services/agreement.service';
import { Agreement } from '../../../../../models/agreement.model';

@Component({
  selector: 'app-agreement-add',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './agreement-add.html'
})
export class AgreementAdd implements AfterViewInit, OnDestroy {
  form: Agreement = {
    loan_type: 'personal',
    title: '',
    description: ''
  };

  isSubmitting: boolean = false;
  errors: { [key: string]: string[] } = {};
  private editorInstance: any;

  constructor(
    private agreementService: AgreementService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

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
    const textarea = document.getElementById('agreementEditor');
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

      const textarea = document.getElementById('agreementEditor');
      if (!textarea) return;

      if (this.editorInstance) {
        try { this.editorInstance.destroy(); } catch (e) {}
        this.editorInstance = null;
      }

      this.editorInstance = CKEDITOR.replace('agreementEditor', {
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

      this.editorInstance.on('change', () => {
        this.form.description = this.editorInstance.getData();
        this.cdr.detectChanges();
      });

      this.cdr.detectChanges();
    } catch (error) {
      console.error('CKEditor init error:', error);
    }
  }

  onSubmit(): void {
    if (this.editorInstance) {
      this.form.description = this.editorInstance.getData();
    }

    this.isSubmitting = true;
    this.errors = {};
    this.cdr.detectChanges();

    this.agreementService.createAgreement(this.form).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.cdr.detectChanges();
        this.router.navigate(['/admin/agreements']);
      },
      error: (err) => {
        this.isSubmitting = false;
        if (err?.status === 422 && err?.error?.errors) {
          this.errors = err.error.errors;
        } else {
          this.errors = { general: [err?.error?.message || 'Failed to create agreement'] };
        }
        this.cdr.detectChanges();
      }
    });
  }
}