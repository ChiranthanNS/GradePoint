import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Select, type SelectOption } from './Select';

const mockOptions: SelectOption[] = [
  { value: '1', label: 'Option 1' },
  { value: '2', label: 'Option 2' },
  { value: '3', label: 'Option 3' },
];

const mockDisabledOptions: SelectOption[] = [
  { value: '1', label: 'Option 1' },
  { value: '2', label: 'Option 2', disabled: true },
  { value: '3', label: 'Option 3' },
];

describe('Select Component', () => {
  describe('Rendering', () => {
    it('should render with label and placeholder', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockOptions}
          placeholder="Choose an option"
        />
      );

      const label = screen.getByText('Test Select');
      expect(label).toBeTruthy();
      
      const button = screen.getByRole('button');
      expect(button.textContent).toContain('Choose an option');
    });

    it('should render with selected value', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value="2"
          onChange={handleChange}
          options={mockOptions}
        />
      );

      const button = screen.getByRole('button');
      expect(button.textContent).toContain('Option 2');
    });

    it('should display required indicator when required', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockOptions}
          required
        />
      );

      const asterisk = screen.getByText('*');
      expect(asterisk).toBeTruthy();
    });

    it('should display error message when error prop provided', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockOptions}
          error="This field is required"
        />
      );

      const error = screen.getByText('This field is required');
      expect(error).toBeTruthy();
      
      const button = screen.getByRole('button');
      expect(button.getAttribute('aria-invalid')).toBe('true');
    });

    it('should be disabled when disabled prop is true', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockOptions}
          disabled
        />
      );

      const button = screen.getByRole('button') as HTMLButtonElement;
      expect(button.disabled).toBe(true);
    });

    it('should render with empty options list', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={[]}
        />
      );

      const button = screen.getByRole('button');
      fireEvent.click(button);
      const noOptions = screen.getByText('No options available');
      expect(noOptions).toBeTruthy();
    });
  });

  describe('Mouse Interactions', () => {
    it('should open listbox on button click', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockOptions}
        />
      );

      const button = screen.getByRole('button');
      fireEvent.click(button);

      expect(button.getAttribute('aria-expanded')).toBe('true');
      const listbox = screen.getByRole('listbox');
      expect(listbox).toBeTruthy();
      expect(screen.getByText('Option 1')).toBeTruthy();
    });

    it('should close listbox on button click when already open', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockOptions}
        />
      );

      const button = screen.getByRole('button');
      
      fireEvent.click(button);
      expect(button.getAttribute('aria-expanded')).toBe('true');

      fireEvent.click(button);
      expect(button.getAttribute('aria-expanded')).toBe('false');
    });

    it('should select option on click', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockOptions}
        />
      );

      fireEvent.click(screen.getByRole('button'));
      const options = screen.getAllByText(/Option/);
      fireEvent.click(options[1]); // Click Option 2

      expect(handleChange).toHaveBeenCalledWith('2');
      expect(screen.getByRole('button').getAttribute('aria-expanded')).toBe('false');
    });

    it('should not select disabled option on click', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockDisabledOptions}
        />
      );

      fireEvent.click(screen.getByRole('button'));
      const options = screen.getAllByText('Option 2');
      fireEvent.click(options[0]);

      expect(handleChange).not.toHaveBeenCalled();
    });

    it('should highlight option on mouse enter', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockOptions}
        />
      );

      fireEvent.click(screen.getByRole('button'));
      const options = screen.getAllByText('Option 2');
      const optionLi = options[0].parentElement;
      
      fireEvent.mouseEnter(optionLi!);

      // After mouse enter, the option should have highlight class
      expect(optionLi?.className).toContain('bg-blue-100');
    });
  });

  describe('Keyboard Navigation', () => {
    it('should open listbox with Enter key', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockOptions}
        />
      );

      const button = screen.getByRole('button');
      button.focus();
      fireEvent.keyDown(button, { key: 'Enter' });

      expect(button.getAttribute('aria-expanded')).toBe('true');
    });

    it('should open listbox with Space key', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockOptions}
        />
      );

      const button = screen.getByRole('button');
      button.focus();
      fireEvent.keyDown(button, { key: ' ' });

      expect(button.getAttribute('aria-expanded')).toBe('true');
    });

    it('should close listbox with Escape key', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockOptions}
        />
      );

      const button = screen.getByRole('button');
      fireEvent.click(button);
      expect(button.getAttribute('aria-expanded')).toBe('true');

      fireEvent.keyDown(button, { key: 'Escape' });
      expect(button.getAttribute('aria-expanded')).toBe('false');
    });

    it('should navigate down through options with ArrowDown', () => {
      const handleChange = vi.fn();
      const { container } = render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockOptions}
        />
      );

      const button = screen.getByRole('button');
      fireEvent.click(button);
      const listbox = screen.getByRole('listbox');

      fireEvent.keyDown(listbox, { key: 'ArrowDown' });
      let options = container.querySelectorAll('[role="option"]');
      expect(options[0].className).toContain('bg-blue-100');

      fireEvent.keyDown(listbox, { key: 'ArrowDown' });
      options = container.querySelectorAll('[role="option"]');
      expect(options[1].className).toContain('bg-blue-100');
    });

    it('should navigate up through options with ArrowUp', () => {
      const handleChange = vi.fn();
      const { container } = render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value="3"
          onChange={handleChange}
          options={mockOptions}
        />
      );

      const button = screen.getByRole('button');
      fireEvent.click(button);
      const listbox = screen.getByRole('listbox');

      fireEvent.keyDown(listbox, { key: 'ArrowUp' });
      let options = container.querySelectorAll('[role="option"]');
      expect(options[1].className).toContain('bg-blue-100');

      fireEvent.keyDown(listbox, { key: 'ArrowUp' });
      options = container.querySelectorAll('[role="option"]');
      expect(options[0].className).toContain('bg-blue-100');
    });

    it('should wrap around when navigating past last option', () => {
      const handleChange = vi.fn();
      const { container } = render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockOptions}
        />
      );

      const button = screen.getByRole('button');
      fireEvent.click(button);

      fireEvent.keyDown(button, { key: 'ArrowDown' });
      fireEvent.keyDown(button, { key: 'ArrowDown' });
      fireEvent.keyDown(button, { key: 'ArrowDown' });
      const options = container.querySelectorAll('[role="option"]');
      expect(options[0].className).toContain('bg-blue-100');
    });

    it('should select highlighted option with Enter key', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockOptions}
        />
      );

      const button = screen.getByRole('button');
      fireEvent.click(button);
      fireEvent.keyDown(button, { key: 'ArrowDown' });
      fireEvent.keyDown(button, { key: 'Enter' });

      expect(handleChange).toHaveBeenCalledWith('1');
      expect(button.getAttribute('aria-expanded')).toBe('false');
    });

    it('should navigate to first option with Home key', () => {
      const handleChange = vi.fn();
      const { container } = render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value="3"
          onChange={handleChange}
          options={mockOptions}
        />
      );

      const button = screen.getByRole('button');
      fireEvent.click(button);
      fireEvent.keyDown(button, { key: 'Home' });

      const options = container.querySelectorAll('[role="option"]');
      expect(options[0].className).toContain('bg-blue-100');
    });

    it('should navigate to last option with End key', () => {
      const handleChange = vi.fn();
      const { container } = render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockOptions}
        />
      );

      const button = screen.getByRole('button');
      fireEvent.click(button);
      fireEvent.keyDown(button, { key: 'End' });

      const options = container.querySelectorAll('[role="option"]');
      expect(options[2].className).toContain('bg-blue-100');
    });

    it('should skip disabled options when navigating', () => {
      const handleChange = vi.fn();
      const { container } = render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockDisabledOptions}
        />
      );

      const button = screen.getByRole('button');
      fireEvent.click(button);
      fireEvent.keyDown(button, { key: 'ArrowDown' });
      fireEvent.keyDown(button, { key: 'ArrowDown' });

      const options = container.querySelectorAll('[role="option"]');
      expect(options[2].className).toContain('bg-blue-100');
    });
  });

  describe('Accessibility', () => {
    it('should have correct ARIA attributes', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockOptions}
        />
      );

      const button = screen.getByRole('button');
      expect(button.getAttribute('aria-haspopup')).toBe('listbox');
      expect(button.getAttribute('aria-expanded')).toBe('false');
      expect(button.getAttribute('aria-invalid')).toBe('false');
    });

    it('should link error message with aria-describedby', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockOptions}
          error="Error message"
        />
      );

      const button = screen.getByRole('button');
      expect(button.getAttribute('aria-describedby')).toBe('test-select-error');
    });

    it('should mark selected option with aria-selected', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value="2"
          onChange={handleChange}
          options={mockOptions}
        />
      );

      fireEvent.click(screen.getByRole('button'));
      const selectedOptions = screen.getAllByText('Option 2');
      expect(selectedOptions[0].parentElement?.getAttribute('aria-selected')).toBe('true');
    });

    it('should mark disabled options with aria-disabled', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockDisabledOptions}
        />
      );

      fireEvent.click(screen.getByRole('button'));
      const disabledOptions = screen.getAllByText('Option 2');
      expect(disabledOptions[0].parentElement?.getAttribute('aria-disabled')).toBe('true');
    });
  });

  describe('Custom Rendering', () => {
    it('should render custom option content', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockOptions}
          renderOption={(option) => <div>Custom: {option.label}</div>}
        />
      );

      fireEvent.click(screen.getByRole('button'));
      expect(screen.getByText('Custom: Option 1')).toBeTruthy();
    });

    it('should render custom value content', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value="2"
          onChange={handleChange}
          options={mockOptions}
          renderValue={(option) => option ? <div>Selected: {option.label}</div> : null}
        />
      );

      expect(screen.getByText('Selected: Option 2')).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle undefined value', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={undefined}
          onChange={handleChange}
          options={mockOptions}
          placeholder="Choose..."
        />
      );

      const button = screen.getByRole('button');
      expect(button.textContent).toContain('Choose...');
    });

    it('should handle numeric value', () => {
      const handleChange = vi.fn();
      const numericOptions = [
        { value: 1, label: 'One' },
        { value: 2, label: 'Two' },
      ];

      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={2}
          onChange={handleChange}
          options={numericOptions}
        />
      );

      const button = screen.getByRole('button');
      expect(button.textContent).toContain('Two');
    });

    it('should not call onChange when clicking disabled select', () => {
      const handleChange = vi.fn();
      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={mockOptions}
          disabled
        />
      );

      fireEvent.click(screen.getByRole('button'));
      expect(handleChange).not.toHaveBeenCalled();
      expect(screen.queryByRole('listbox')).toBeNull();
    });

    it('should handle all options disabled', () => {
      const handleChange = vi.fn();
      const allDisabled = [
        { value: '1', label: 'Option 1', disabled: true },
        { value: '2', label: 'Option 2', disabled: true },
      ];

      render(
        <Select
          id="test-select"
          name="test"
          label="Test Select"
          value={null}
          onChange={handleChange}
          options={allDisabled}
        />
      );

      fireEvent.click(screen.getByRole('button'));
      const options = screen.getAllByText(/Option/);
      options.forEach(opt => {
        fireEvent.click(opt);
      });

      expect(handleChange).not.toHaveBeenCalled();
    });
  });
});
