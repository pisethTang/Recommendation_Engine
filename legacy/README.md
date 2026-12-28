# Movie Recommendation Engine

A content-based movie recommendation system that suggests movies similar to a user's favorite movie.

## Overview

This project builds a movie recommendation engine using **content-based filtering**. Given a movie title, the system finds and recommends other movies with similar characteristics such as genre, director, cast, plot overview, runtime, release year, and ratings.

The project was developed as part of the *Programming for Data Science* course at the Institute of Technology of Cambodia.

## How It Works

1. **Data Collection & Preprocessing**
   - The dataset contains movie records with features such as year of release, watch time, meta score, votes, and gross collection.
   - Missing values are handled through appropriate imputation strategies.
   - Additional features (overview, director, stars, genre) are collected via web scraping and the TMDB API.

2. **Feature Engineering**
   - Multiple movie features are combined into a single text column called `tags`.
   - The `tags` column includes genre, director, stars, overview, watch time, year of release, meta score, votes, and gross collection.

3. **Text Processing**
   - **Porter Stemmer** is applied to reduce words to their root forms.
   - **CountVectorizer** converts the `tags` text into numerical feature vectors using a bag-of-words representation.

4. **Recommendation Model**
   - **K-Nearest Neighbors (KNN)** with **cosine similarity** is used to find the most similar movies based on their feature vectors.

5. **Deployment**
   - The recommendation system is deployed as an interactive web application using **Streamlit**.
   - Movie posters are fetched dynamically using the **TMDB API**.

## Tech Stack

- Python
- pandas
- scikit-learn
- NLTK (PorterStemmer)
- Streamlit
- TMDB API
- IMDb web scraping

## Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd Recommendation_Engine
   ```

2. Create and activate a virtual environment (recommended):

   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

   > If `requirements.txt` is not available, install the core packages manually:
   > ```bash
   > pip install pandas scikit-learn nltk streamlit requests
   > ```

## Usage

Run the Streamlit app:

```bash
streamlit run main.py
```

Select or type a movie title, and the app will display a list of recommended similar movies along with their posters.

## Dataset

- The original dataset contains 9,836 movie records.
- Approximately 34% of records had at least one missing value.
- Numerical features include meta score, votes, and gross collection.
- Additional features such as overview, director, and cast were scraped from IMDb and TMDB.

## Model Evaluation

The model was evaluated through user surveys. Users reported that at least two out of the recommended movies were relevant or similar to their favorite movie, indicating satisfactory performance for the content-based approach.

## Project Structure

```
Recommendation_Engine/
├── main.py              # Streamlit application entry point
├── README.md            # Project documentation
├── pyproject.toml       # Project configuration
├── write-up/            # Project report and assets
│   ├── Movie_Recommendation_Engine.pdf
│   └── ...
└── .vscode/
    └── settings.json
```

## Future Improvements

- Incorporate collaborative filtering or a hybrid recommendation approach.
- Apply more formal evaluation metrics such as precision@k and recall@k.
- Expand the dataset with more recent movies and richer metadata.

## Authors

- Tang Piseth
- Set Mongkol
- Thornthea Gechhai
- You Phakkorn
- Sreng Seangleng
- Thong Chhunher

## References

- Wang, Z., Yu, X., Feng, N., & Wang, Z. (2014). An improved collaborative movie recommendation system using computational intelligence. *Journal of Visual Languages and Computing*, 25(6), 667–675.
- Manogaran, G., Logesh, R., Chandrashekhar, M., Challa, A., & Vijayakumar, V. (2017). A personalised movie recommendation system based on collaborative filtering. *International Journal of High Performance Computing and Networking*, 10(1/2), 54.
- [Content-Based Movie Recommendation System – Medium](https://medium.com/web-mining-is688-spring-2021/content-based-movie-recommendation-system-72f122641eab)
- [Getting Started with a Movie Recommendation System – Kaggle](https://www.kaggle.com/code/ibtesama/getting-started-with-a-movie-recommendation-system)
- [Movie Ratings and Recommendation Using KNN – Kaggle](https://www.kaggle.com/code/heeraldedhia/movie-ratings-andrecommendation-using-knn)
