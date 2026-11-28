/**
 * Review.js — Customer review carousel
 * -------------------------------------
 * Shows one review at a time. Users can:
 * - go next / previous (wraps around the list)
 * - jump to a random review with "surprise me"
 *
 * What this component teaches:
 * 1. useState to remember "which review is on screen?"
 * 2. Destructuring one object from an array: reviews[index]
 * 3. Wrapping an index so next/prev never go out of bounds
 *
 * id="reviews" matches the navbar / footer link href="#reviews"
 */

import { useState } from 'react'
import { reviews } from '../data'
import Title from './Title'
import '../scss/components/_review.scss'

const Review = () => {
  // index is a number: 0 = first review, 1 = second, and so on.
  // Changing index makes React re-render this component with a different person.
  const [index, setIndex] = useState(0)

  // Pull the current person's fields out of the array so the JSX can use short names.
  const { name, job, image, text } = reviews[index]

  /**
   * checkNumber — keep the index inside the array
   * ----------------------------------------------
   * Next on the last review → 0 (first review).
   * Previous on the first review → last index.
   * Any other number is returned unchanged.
   */
  const checkNumber = (number) => {
    if (number > reviews.length - 1) {
      return 0
    }
    if (number < 0) {
      return reviews.length - 1
    }
    return number
  }

  /**
   * setIndex can take a number OR a function.
   *
   * We pass a function (an "updater"):
   *   (current) => checkNumber(current + 1)
   *
   * React calls that function and hands in the LATEST index as `current`.
   * We add 1 (or subtract 1), then checkNumber wraps it if we walked off the list.
   *
   */
  const nextPerson = () => {
    setIndex((current) => checkNumber(current + 1))
  }

  const prevPerson = () => {
    setIndex((current) => checkNumber(current - 1))
  }

  /**
   * randomPerson — "surprise me"
   * -----------------------------
   * Math.random() * length gives 0 up to (but not including) the length.
   * Math.floor turns that into a valid array index.
   *
   * If we land on the review already showing, bump by 1 and wrap with checkNumber
   * so the button actually changes the card (unless there is only one review).
   */
  const randomPerson = () => {
    let randomNumber = Math.floor(Math.random() * reviews.length)
    if (randomNumber === index) {
      randomNumber = index + 1
    }
    setIndex(checkNumber(randomNumber))
  }

  return (
    <section className='section reviews' id='reviews'>
      <Title title='our' subTitle='reviews' />

      {/* One <article> = one review card. Content comes from reviews[index]. */}
      <article className='review'>
        <div className='img-container'>
          <img src={image} alt={name} className='person-img' />
          {/* Decorative quote mark (Font Awesome). Hidden from the text content. */}
          <span className='quote-icon'>
            <i className='fas fa-quote-right'></i>
          </span>
        </div>
        <h4 className='author'>{name}</h4>
        <p className='job'>{job}</p>
        <p className='info'>{text}</p>

        {/* Prev / next sit together; each button has an aria-label for screen readers. */}
        <div className='button-container'>
          <button type='button' className='prev-btn' onClick={prevPerson} aria-label='Previous review'>
            <i className='fas fa-chevron-left'></i>
          </button>
          <button type='button' className='next-btn' onClick={nextPerson} aria-label='Next review'>
            <i className='fas fa-chevron-right'></i>
          </button>
        </div>

        <button type='button' className='random-btn' onClick={randomPerson}>
          surprise me
        </button>
      </article>
    </section>
  )
}

export default Review
