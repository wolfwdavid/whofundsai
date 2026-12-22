import { mount, flushSync } from 'svelte';
import './app.css';
import App from './App.svelte';

mount(App, { target: document.getElementById('app') });
flushSync(); // run mount effects now, before any queued state change renders
