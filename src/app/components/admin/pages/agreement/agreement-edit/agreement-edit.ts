import { Component, OnInit, AfterViewInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AgreementService } from '../../../../../services/agreement.service';
import { Agreement } from '../../../../../models/agreement.model';

@Component({
  selector: 'app-agreement-edit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './agreement-edit.html'
})
export class AgreementEdit implements OnInit, AfterViewInit, OnDestroy {
  agreementId!: number;

  form: Agreement = {
    loan_type: 'personal',
    title: '',
    description: ''
  };

  isLoading: boolean = false;
  isSubmitting: boolean = false;
  errors: { [key: string]: string[] } = {};
  private editorInstance: any;
  private editorReady: boolean = false;
  private pendingDescription: string = '';

  constructor(
    private agreementService: AgreementService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.agreementId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadAgreement();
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

  loadAgreement(): void {
    this.isLoading = true;
    this.cdr.detectChanges();

    this.agreementService.getAgreement(this.agreementId).subscribe({
      next: (res) => {
        this.form = {
          loan_type: res.data.loan_type,
          title: res.data.title,
          description: res.data.description
        };
        this.pendingDescription = res.data.description;
        this.isLoading = false;

        if (this.editorReady && this.editorInstance) {
          this.editorInstance.setData(this.pendingDescription);
        }

        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
        this.router.navigate(['/admin/agreements']);
      }
    });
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

      this.editorInstance.on('instanceReady', () => {
        this.editorReady = true;
        if (this.pendingDescription) {
          this.editorInstance.setData(this.pendingDescription);
        }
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

    this.agreementService.updateAgreement(this.agreementId, this.form).subscribe({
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
          this.errors = { general: [err?.error?.message || 'Failed to update agreement'] };
        }
        this.cdr.detectChanges();
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/admin/agreements']);
  }
}