import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FormError, type FormErrorProps } from './FormError';

// Test helper to render FormError with default props
const renderFormError = (props: Partial<FormErrorProps> = {}) => {
  const defaultProps: FormErrorProps = {
    error: null,
    ...props,
  };
  return render(<FormError {...defaultProps} />);
};

describe('FormError', () => {
  describe('rendering', () => {
    it('should not render when error is null', () => {
      const { container } = renderFormError({ error: null });
      expect(container.firstChild).toBeNull();
    });

    it('should not render when error is undefined', () => {
      const { container } = renderFormError({ error: undefined });
      expect(container.firstChild).toBeNull();
    });

    it('should not render when show is false', () => {
      const { container } = renderFormError({
        error: 'Error message',
        show: false,
      });
      expect(container.firstChild).toBeNull();
    });

    it('should not render when error array is empty', () => {
      const { container } = renderFormError({ error: [] });
      expect(container.firstChild).toBeNull();
    });

    it('should render when error is a non-empty string', () => {
      renderFormError({ error: 'Email is required' });
      expect(screen.getByText('Email is required')).toBeInTheDocument();
    });

    it('should render when error is a non-empty array', () => {
      renderFormError({
        error: ['Error 1', 'Error 2'],
      });
      expect(screen.getByText('Error 1')).toBeInTheDocument();
      expect(screen.getByText('Error 2')).toBeInTheDocument();
    });

    it('should render with title when provided', () => {
      renderFormError({
        error: 'Validation failed',
        title: 'Form Error',
      });
      expect(screen.getByText('Form Error')).toBeInTheDocument();
      expect(screen.getByText('Validation failed')).toBeInTheDocument();
    });
  });

  describe('error message formatting', () => {
    it('should display single error string directly', () => {
      renderFormError({ error: 'This field is required' });
      expect(screen.getByText('This field is required')).toBeInTheDocument();
    });

    it('should format single-item array as simple text', () => {
      renderFormError({ error: ['Email must be valid'] });
      expect(screen.getByText('Email must be valid')).toBeInTheDocument();
    });

    it('should format multi-item array as list', () => {
      const errors = ['Email is required', 'Email must be valid', 'Email must be unique'];
      renderFormError({ error: errors });

      errors.forEach((err) => {
        expect(screen.getByText(err)).toBeInTheDocument();
      });

      // Verify list structure
      const listItems = screen.getAllByRole('listitem');
      expect(listItems).toHaveLength(errors.length);
    });
  });

  describe('variants', () => {
    it('should render with error variant (default)', () => {
      const { container } = renderFormError({
        error: 'Error message',
        variant: 'error',
      });
      const alert = container.querySelector('[role="alert"]');
      expect(alert).toBeInTheDocument();
    });

    it('should render with warning variant', () => {
      const { container } = renderFormError({
        error: 'Warning message',
        variant: 'warning',
      });
      const alert = container.querySelector('[role="status"]');
      expect(alert).toBeInTheDocument();
    });

    it('should render with info variant', () => {
      const { container } = renderFormError({
        error: 'Info message',
        variant: 'info',
      });
      const alert = container.querySelector('[role="status"]');
      expect(alert).toBeInTheDocument();
    });

    it('should use error role for error variant', () => {
      const { container } = renderFormError({
        error: 'Error',
        variant: 'error',
      });
      const alert = container.querySelector('[role="alert"]');
      expect(alert).toBeInTheDocument();
    });

    it('should use status role for non-error variants', () => {
      const { container } = renderFormError({
        error: 'Warning',
        variant: 'warning',
      });
      const alert = container.querySelector('[role="status"]');
      expect(alert).toBeInTheDocument();
    });
  });

  describe('dismissible alert', () => {
    it('should render dismiss button when dismissible is true', () => {
      renderFormError({
        error: 'Error message',
        dismissible: true,
      });
      const dismissButton = screen.getByLabelText('Dismiss alert');
      expect(dismissButton).toBeInTheDocument();
    });

    it('should not render dismiss button when dismissible is false', () => {
      renderFormError({
        error: 'Error message',
        dismissible: false,
      });
      const dismissButton = screen.queryByLabelText('Dismiss alert');
      expect(dismissButton).not.toBeInTheDocument();
    });

    it('should call onDismiss when dismiss button is clicked', () => {
      const onDismiss = vi.fn();
      renderFormError({
        error: 'Error message',
        dismissible: true,
        onDismiss,
      });

      const dismissButton = screen.getByLabelText('Dismiss alert');
      fireEvent.click(dismissButton);

      expect(onDismiss).toHaveBeenCalledOnce();
    });

    it('should hide error when dismissed', () => {
      const { rerender } = renderFormError({
        error: 'Error message',
        dismissible: true,
      });

      expect(screen.getByText('Error message')).toBeInTheDocument();

      const dismissButton = screen.getByLabelText('Dismiss alert');
      fireEvent.click(dismissButton);

      // Re-render with same props
      rerender(<FormError error="Error message" dismissible={true} />);

      // After dismissal, error should not be visible in a fresh render
      // (The component internally tracks dismiss state)
      expect(screen.queryByText('Error message')).not.toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    it('should have aria-live for error variant', () => {
      const { container } = renderFormError({
        error: 'Error message',
        variant: 'error',
      });
      const alert = container.querySelector('[aria-live="assertive"]');
      expect(alert).toBeInTheDocument();
    });

    it('should have aria-live polite for warning variant', () => {
      const { container } = renderFormError({
        error: 'Warning message',
        variant: 'warning',
      });
      const alert = container.querySelector('[aria-live="polite"]');
      expect(alert).toBeInTheDocument();
    });

    it('should have errorId when provided', () => {
      renderFormError({
        error: 'Error message',
        errorId: 'email-error',
      });
      const wrapper = screen.getByText('Error message').closest('div')?.closest('div');
      expect(wrapper).toHaveAttribute('id', 'email-error');
    });

    it('should have role alert for error variant', () => {
      const { container } = renderFormError({
        error: 'Error message',
        variant: 'error',
      });
      const alert = container.querySelector('[role="alert"]');
      expect(alert).toBeInTheDocument();
    });
  });

  describe('CSS classes', () => {
    it('should apply custom className', () => {
      const { container } = renderFormError({
        error: 'Error message',
        className: 'custom-class',
      });
      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper).toHaveClass('custom-class');
    });

    it('should always have w-full class', () => {
      const { container } = renderFormError({
        error: 'Error message',
      });
      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper).toHaveClass('w-full');
    });
  });

  describe('edge cases', () => {
    it('should handle empty string error as falsy', () => {
      const { container } = renderFormError({ error: '' });
      expect(container.firstChild).toBeNull();
    });

    it('should handle whitespace-only string as error', () => {
      const { container } = renderFormError({ error: '   ' });
      // Whitespace-only content is rendered but has no visible text
      const alert = container.querySelector('[role="alert"]');
      expect(alert).toBeInTheDocument();
    });

    it('should handle very long error message', () => {
      const longError = 'A'.repeat(500);
      renderFormError({ error: longError });
      expect(screen.getByText(longError)).toBeInTheDocument();
    });

    it('should handle special characters in error message', () => {
      const specialError = 'Error: <script>alert("xss")</script>';
      renderFormError({ error: specialError });
      // Error should be safely escaped
      expect(screen.getByText(specialError)).toBeInTheDocument();
    });

    it('should handle array with empty strings', () => {
      const errors = ['Error 1', '', 'Error 2'];
      renderFormError({ error: errors });
      // All items including empty strings should be rendered
      expect(screen.getByText('Error 1')).toBeInTheDocument();
      expect(screen.getByText('Error 2')).toBeInTheDocument();
    });

    it('should re-render when error changes', () => {
      const { rerender } = renderFormError({ error: 'Error 1' });
      expect(screen.getByText('Error 1')).toBeInTheDocument();

      rerender(<FormError error="Error 2" />);
      expect(screen.queryByText('Error 1')).not.toBeInTheDocument();
      expect(screen.getByText('Error 2')).toBeInTheDocument();
    });

    it('should re-render when show prop changes', () => {
      const { rerender } = renderFormError({
        error: 'Error message',
        show: true,
      });
      expect(screen.getByText('Error message')).toBeInTheDocument();

      rerender(<FormError error="Error message" show={false} />);
      expect(screen.queryByText('Error message')).not.toBeInTheDocument();
    });
  });

  describe('integration with form fields', () => {
    it('should work with aria-describedby linkage', () => {
      const { container } = renderFormError({
        error: 'Email is required',
        errorId: 'email-field-error',
      });
      const alert = container.querySelector('#email-field-error');
      expect(alert).toBeInTheDocument();
    });

    it('should display multiple field errors in one alert', () => {
      renderFormError({
        error: ['Email is required', 'Email format invalid'],
        title: 'Email Validation',
      });
      expect(screen.getByText('Email Validation')).toBeInTheDocument();
      expect(screen.getByText('Email is required')).toBeInTheDocument();
      expect(screen.getByText('Email format invalid')).toBeInTheDocument();
    });
  });
});
