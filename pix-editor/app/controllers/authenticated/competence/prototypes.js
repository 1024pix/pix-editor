import Controller from '@ember/controller';
import { tracked } from '@glimmer/tracking';

export default class PrototypesController extends Controller {
  @tracked localizedFrameworkTubes = null;
}
