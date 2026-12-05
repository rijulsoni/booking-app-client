import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "./store/store";

// Use these instead of plain useDispatch/useSelector so thunks and state are typed.
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
