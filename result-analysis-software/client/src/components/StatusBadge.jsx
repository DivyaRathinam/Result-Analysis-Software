import React from 'react';

const StatusBadge = ({ status }) => {
  const styles = {
    processed: 'badge-success',
    processing: 'badge-warning',
    validating: 'badge-info',
    error: 'badge-danger',
    uploaded: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
  };
  return <span className={styles[status] || styles.uploaded + ' badge'}>{status}</span>;
};

export default StatusBadge;
