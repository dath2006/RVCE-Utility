import React, { useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { ArrowRight, CalendarDays, Clock, GraduationCap, User } from "@/lib/icons";
import WaveLoader from "./Loading";
import axios from "axios";
import { toast } from "sonner";
import { useAuth0 } from "@auth0/auth0-react";

function TimeTable() {
  const [timetable, setTimeTable] = useState();
  const [timeSlots, setTimeSlots] = useState([]);
  const { user, isLoading, isAuthenticated, getAccessTokenSilently } =
    useAuth0();
  const [loading, setLoading] = useState(false);
  const [timeSlotMatrix, setTimeSlotMatrix] = useState([]);
  const days = ["Time", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

  const getTimeTable = useCallback(async () => {
    try {
      if (!isLoading && isAuthenticated) {
        setLoading(true);
        const token = await getAccessTokenSilently();
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/timetable?email=${user.email}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (res.data.timeTable) {
          setTimeTable(() => {
            return res.data.timeTable;
          });
          setTimeSlots(() => {
            const filteredSlots = res.data.timeTable.timeSlots.filter(
              (slot) => !slot.slotId.includes("break"),
            );

            return filteredSlots;
          });
        } else {
          toast.error("Error fetching timetable !");
        }
      }
    } catch (error) {
      console.error("Error fetching timetable:", error);
      toast.error("Error fetching timetable !");
    } finally {
      setLoading(false);
    }
  }, [getAccessTokenSilently, isAuthenticated, isLoading, user?.email]);

  // Create a grid matrix for proper event placement
  const createTimeSlotMatrix = useCallback(() => {
    if (!timetable || !timeSlots) {
      return [];
    }

    // Initialize the matrix with empty rows for all time slots
    const matrix = timeSlots.map(() => Array(5).fill({ event: null, span: 1 }));

    // Fill in the events
    timeSlots.forEach((slot, slotIndex) => {
      timetable.events?.forEach((event) => {
        if (event.slotId === slot.slotId) {
          // Set the current slot
          matrix[slotIndex][event.dayIndex] = { event, span: event.duration };

          // If this is a multi-period event, mark subsequent slots
          if (event.duration > 1) {
            for (
              let i = 1;
              i < event.duration && slotIndex + i < timeSlots.length;
              i++
            ) {
              matrix[slotIndex + i][event.dayIndex] = { event: null, span: 0 };
            }
          }
        }
      });
    });

    setTimeSlotMatrix(matrix);
  }, [timeSlots, timetable]);

  useEffect(() => {
    getTimeTable();
  }, [getTimeTable]);

  useEffect(() => {
    if (timetable && timeSlots) {
      createTimeSlotMatrix();
    }
  }, [createTimeSlotMatrix, timetable, timeSlots]);

  return loading ? (
    <WaveLoader />
  ) : (
    <div className="tt-shell">
      <div className="tt-header">
        <h2 className="tt-title">
          <CalendarDays size={17} />
          Weekly Timetable View
        </h2>
        <p className="tt-sub">
          Live schedule with period durations and course details.
        </p>
        <div className="tt-hint">
          <ArrowRight size={14} />
          Swipe horizontally on mobile to view full table
        </div>
      </div>

      <div className="tt-scroll s-scroll">
        <div className="tt-table">
          <div className="tt-grid">
            {days.map((day) => (
              <div className="tt-head" key={day}>{day}</div>
            ))}

            {timeSlots.map((slot, rowIndex) => (
              <React.Fragment key={slot.slotId}>
                <div className="tt-time">{slot.display}</div>
                {timeSlotMatrix[rowIndex]?.map((cell, dayIndex) => {
                  if (!cell || cell.span === 0) return null;

                  if (!cell.event) {
                    return <div className="tt-empty" key={`empty-${dayIndex}-${slot.id}`} />;
                  }

                  const course = timetable.courses.find(
                    (c) => c.name === cell.event.courseId,
                  );

                  if (!course) {
                    return (
                      <div className="tt-empty" key={`empty-${dayIndex}-${slot.slotId}`} />
                    );
                  }

                  return (
                    <EventCard
                      key={`${cell.event.day}-${cell.event.slotId}`}
                      event={cell.event}
                      course={course}
                    />
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const EventCard = ({ event, course }) => {
  return (
    <div
      className={`tt-event tt-event--${course.type}`}
      style={{ gridRow: `span ${event.duration}` }}
    >
      <div className="flex flex-col h-full">
        <div className="font-semibold text-sm md:text-base text-foreground">
          {course.name}
        </div>
        <div className="text-xs text-muted-foreground line-clamp-1">
          {course.fullName}
        </div>
        <div className="mt-auto space-y-1">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <User size={12} />
            <span className="line-clamp-1">{course.instructor}</span>
          </div>
          {course.type === "lab" && (
            <div className="flex items-center gap-1 text-xs text-[var(--ok)]">
              <GraduationCap size={12} />
              <span>Lab Session</span>
            </div>
          )}
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock size={12} />
            <span>
              {event.duration > 1 ? "Double Period" : "Single Period"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

EventCard.propTypes = {
  event: PropTypes.shape({
    duration: PropTypes.number.isRequired,
  }).isRequired,
  course: PropTypes.shape({
    type: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    fullName: PropTypes.string,
    instructor: PropTypes.string,
  }).isRequired,
};

export default TimeTable;
