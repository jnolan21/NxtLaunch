'use client';

import Link from 'next/link';

function NotFound() {
    return (
        <div style={styles.notFoundContainer}>
            <div style={styles.mainDiv}>
                <h1 style={styles.header}>404</h1>
                <p style={styles.text}>
                    This page does not exist. Please check the URL or try another page.
                </p>

                <Link href="/" style={styles.button}>Go to home page</Link>
            </div>
        </div>
    )
}


// Simple CSS just added her to avoid the need for another file
const styles = {
    notFoundContainer: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    mainDiv: {
        textAlign: 'center',
        padding: '2rem',
    },
    header: {
        fontSize: '3rem',
        fontWeight: '700',
        marginBottom: '1rem',
    },
    text: {
        fontSize: '1.1rem',
        color: '#666',
        marginBottom: '1.5rem',
    },
    button: {
        display: 'inline-block',
        padding: '0.6rem 1.2rem',
        backgroundColor: 'blue',
        color: '#fff',
        textDecoration: 'none',
        borderRadius: '6px',
        fontWeight: '500',
    }
};

export default NotFound;