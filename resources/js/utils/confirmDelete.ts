import Swal from 'sweetalert2';

interface ConfirmDeleteOptions {
    title?: string;
    text?: string;
    confirmButtonText?: string;
    cancelButtonText?: string;
}

/**
 * Shows a Metronic-styled delete confirmation dialog using SweetAlert2
 *
 * @param options Configuration options for the confirmation dialog
 * @returns Promise that resolves to true if confirmed, false if cancelled
 *
 * @example
 * const confirmed = await confirmDelete({
 *   title: 'Delete Company?',
 *   text: `Are you sure you want to delete "${companyName}"? This action cannot be undone.`,
 * });
 *
 * if (confirmed) {
 *   // Perform delete
 * }
 */
export const confirmDelete = async (options: ConfirmDeleteOptions = {}): Promise<boolean> => {
    const {
        title = 'Are you sure?',
        text = 'You won\'t be able to revert this!',
        confirmButtonText = 'Yes, delete it!',
        cancelButtonText = 'Cancel',
    } = options;

    const result = await Swal.fire({
        title,
        text,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#f1416c', // Metronic danger color
        cancelButtonColor: '#e4e6ef',  // Metronic light color
        confirmButtonText,
        cancelButtonText,
        buttonsStyling: false,
        customClass: {
            confirmButton: 'btn btn-danger',
            cancelButton: 'btn btn-light',
        },
        reverseButtons: true, // Cancel button on left, Confirm on right
    });

    return result.isConfirmed;
};

/**
 * Shows a success message after successful deletion
 */
export const showDeleteSuccess = (message: string = 'Deleted successfully!') => {
    Swal.fire({
        title: 'Deleted!',
        text: message,
        icon: 'success',
        confirmButtonColor: '#009ef7', // Metronic primary color
        confirmButtonText: 'OK',
        buttonsStyling: false,
        customClass: {
            confirmButton: 'btn btn-primary',
        },
        timer: 2000,
        timerProgressBar: true,
    });
};
