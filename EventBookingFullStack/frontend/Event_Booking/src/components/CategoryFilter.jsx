import Button from 'react-bootstrap/Button';
import styles from './categoryfilter.module.css';



function CategoryFilter({ categories = [], selectedCategory, onSelectCategory }) {
  const availableCategories = ['All', ...categories];
  return (
    <div className={styles.categoryFilter}>
      <div className={styles.categoryButtons}>
        {availableCategories.map((category) => (
          <Button
            key={category}
            className={`${styles.categoryButton} ${
              selectedCategory === category ? styles.active : ''
            }`}
            variant="light"
            onClick={() => onSelectCategory(category)}
          >
            {category}
          </Button>
        ))}
      </div>
    </div>
  );
}

export default CategoryFilter;