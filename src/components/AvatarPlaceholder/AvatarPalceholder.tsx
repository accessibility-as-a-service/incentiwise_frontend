import { useState } from 'react';
import styles from './AvatarPalceholder.module.scss';
import cx from 'classnames';
import { Tooltip } from '@contentful/f36-components';

const AvatarPlaceholder = ({ name, className }: { name: string; className?: string }) => {
    // Comprehensive color palette with diverse color schemes
    const colorThemes = {
        // Warm colors
        warm: [
            '#FF6B6B',
            '#FF8E8E',
            '#FFB3B3',
            '#FF4757',
            '#FF3742',
            '#FF6348',
            '#FF7675',
            '#FD79A8',
            '#E84393',
            '#E17055',
            '#D63031',
            '#74B9FF',
            '#0984E3',
            '#6C5CE7',
            '#A29BFE',
            '#FDCB6E',
            '#E17055',
            '#E84393',
            '#FD79A8',
            '#FF7675',
        ],

        // Cool colors
        cool: [
            '#4ECDC4',
            '#45B7D1',
            '#96CEB4',
            '#54A0FF',
            '#5F27CD',
            '#00D2D3',
            '#48CAE4',
            '#A8DADC',
            '#457B9D',
            '#1D3557',
            '#669BBC',
            '#82B1FF',
            '#64B5F6',
            '#42A5F5',
            '#2196F3',
            '#1E88E5',
            '#1976D2',
            '#1565C0',
            '#0D47A1',
            '#81C784',
        ],

        // Vibrant colors
        vibrant: [
            '#FECA57',
            '#FF9FF3',
            '#FF9F43',
            '#F77F00',
            '#FCBF49',
            '#EAE2B7',
            '#E63946',
            '#D62828',
            '#C1121F',
            '#FFCC02',
            '#FFC107',
            '#FF9800',
            '#FF5722',
            '#F44336',
            '#E91E63',
            '#9C27B0',
            '#673AB7',
            '#3F51B5',
            '#2196F3',
            '#00BCD4',
        ],

        // Pastel colors
        pastel: [
            '#FFB3BA',
            '#FFDFBA',
            '#FFFFBA',
            '#BAFFBA',
            '#BAE1FF',
            '#D4BAFF',
            '#FFBAF3',
            '#FFC9DE',
            '#C9FFE5',
            '#D6EFFF',
            '#FFE5CC',
            '#E5CCFF',
            '#CCFFE5',
            '#FFCCF2',
            '#CCE5FF',
            '#F0CCB3',
            '#B3F0CC',
            '#CCB3F0',
            '#F0B3CC',
            '#B3CCF0',
        ],

        // Nature colors
        nature: [
            '#2ECC71',
            '#27AE60',
            '#16A085',
            '#1ABC9C',
            '#3498DB',
            '#2980B9',
            '#9B59B6',
            '#8E44AD',
            '#34495E',
            '#2C3E50',
            '#F39C12',
            '#E67E22',
            '#E74C3C',
            '#C0392B',
            '#D35400',
            '#A0522D',
            '#8FBC8F',
            '#90EE90',
            '#98FB98',
            '#F0E68C',
        ],

        // Professional colors
        professional: [
            '#2C3E50',
            '#34495E',
            '#7F8C8D',
            '#95A5A6',
            '#BDC3C7',
            '#ECF0F1',
            '#3498DB',
            '#2980B9',
            '#1ABC9C',
            '#16A085',
            '#27AE60',
            '#2ECC71',
            '#F39C12',
            '#E67E22',
            '#E74C3C',
            '#C0392B',
            '#9B59B6',
            '#8E44AD',
            '#636e72',
            '#74b9ff',
        ],
    };

    // Generate comprehensive color mapping for all letter combinations
    const generateCompleteColorPalette = () => {
        const palette: { [key: string]: string } = {};
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const allColors = [
            ...colorThemes.warm,
            ...colorThemes.cool,
            ...colorThemes.vibrant,
            ...colorThemes.pastel,
            ...colorThemes.nature,
            ...colorThemes.professional,
        ];

        let colorIndex = 0;

        // Generate all two-letter combinations (AA to ZZ)
        for (let i = 0; i < letters.length; i++) {
            for (let j = 0; j < letters.length; j++) {
                const combination = letters[i] + letters[j];
                palette[combination] = allColors[colorIndex % allColors.length];
                colorIndex++;
            }
        }

        // Add some special single letter fallbacks
        for (let i = 0; i < letters.length; i++) {
            palette[letters[i]] = allColors[(i * 3) % allColors.length];
        }

        return palette;
    };

    const colorPalette = generateCompleteColorPalette();

    // Function to get color from initials with guaranteed coverage
    const getColorFromInitials = (initials: string): string => {
        const upperInitials = initials.toUpperCase();

        // For single character
        if (upperInitials.length === 1) {
            return colorPalette[upperInitials] || '#6C5CE7';
        }

        // For two characters
        if (upperInitials.length === 2) {
            return colorPalette[upperInitials] || colorPalette[upperInitials[0]] || '#74B9FF';
        }

        // For three or more characters, use first two
        if (upperInitials.length >= 3) {
            const firstTwo = upperInitials.substring(0, 2);
            return colorPalette[firstTwo] || '#A29BFE';
        }

        return '#DDA0DD'; // Fallback color
    };

    // Extract initials from full name with smart logic
    const getInitials = (fullName: string): string => {
        const names = fullName
            .trim()
            .split(' ')
            .filter((name) => name.length > 0);

        if (names.length === 0) {
            return '??';
        }

        if (names.length === 1) {
            // Single name - take first two letters
            return names[0].substring(0, 2).toUpperCase();
        } else if (names.length === 2) {
            // Two names - take first letter of each
            return names.map((name) => name.charAt(0).toUpperCase()).join('');
        } else {
            // Three or more names - take first letter of first and last name
            return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
        }
    };

    // Get contrasting text color for better readability
    const getTextColor = (backgroundColor: string): string => {
        // Handle HSL colors
        if (backgroundColor.startsWith('hsl')) {
            return '#FFFFFF'; // Default to white for HSL colors
        }

        // Convert hex to RGB
        const hex = backgroundColor.replace('#', '');
        if (hex.length !== 6) return '#FFFFFF';

        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);

        // Calculate brightness using relative luminance formula
        const brightness = (r * 299 + g * 587 + b * 114) / 1000;

        return brightness > 128 ? '#000000' : '#FFFFFF';
    };

    const initials = getInitials(name);
    const backgroundColor = getColorFromInitials(initials);
    const textColor = getTextColor(backgroundColor);

    return (
        <div
            className={cx(styles.root, className)}
            style={{
                backgroundColor,
                // color: textColor
            }}
            // title={name}
        >
            <Tooltip content={name}>
                <span>{initials}</span>
            </Tooltip>
        </div>
    );
};

export default AvatarPlaceholder;
