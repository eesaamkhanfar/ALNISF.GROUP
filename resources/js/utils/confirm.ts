import Swal from 'sweetalert2';

interface ConfirmOptions {
    title?: string;
    text?: string;
    confirmButtonText?: string;
    cancelButtonText?: string;
    icon?: 'warning' | 'question' | 'info' | 'success' | 'error';
    confirmButtonColor?: string;
}

/**
 * Shows a Metronic-styled confirmation dialog using SweetAlert2
 *
 * @param options Configuration options for the confirmation dialog
 * @returns Promise that resolves to true if confirmed, false if cancelled
 *
 * @example
 * const confirmed = await confirm({
 *   title: 'Enable Two-Factor Authentication?',
 *   text: 'This will add additional security to your account.',
 *   icon: 'question',
 * });
 *
 * if (confirmed) {
 *   // Perform action
 * }
 */
export const confirm = async (options: ConfirmOptions = {}): Promise<boolean> => {
    const {
        title = 'Are you sure?',
        text = 'Please confirm your action',
        confirmButtonText = 'Yes, proceed',
        cancelButtonText = 'Cancel',
        icon = 'question',
        confirmButtonColor = '#009ef7', // Metronic primary color
    } = options;

    const result = await Swal.fire({
        title,
        text,
        icon,
        showCancelButton: true,
        confirmButtonColor,
        cancelButtonColor: '#e4e6ef',  // Metronic light color
        confirmButtonText,
        cancelButtonText,
        buttonsStyling: false,
        customClass: {
            confirmButton: 'btn btn-primary',
            cancelButton: 'btn btn-light',
        },
        reverseButtons: true, // Cancel button on left, Confirm on right
    });

    return result.isConfirmed;
};

/**
 * Shows a success message
 */
export const showSuccess = (title: string = 'Success!', message?: string) => {
    Swal.fire({
        title,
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

/**
 * Shows an error message
 */
export const showError = (title: string = 'Error!', message?: string) => {
    Swal.fire({
        title,
        text: message,
        icon: 'error',
        confirmButtonColor: '#009ef7', // Metronic primary color
        confirmButtonText: 'OK',
        buttonsStyling: false,
        customClass: {
            confirmButton: 'btn btn-primary',
        },
    });
};
